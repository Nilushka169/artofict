import { ObjectId } from 'mongodb';
import { readJsonBody, sendJson, verifyAdminRequest } from './_lib/auth.js';
import { getLprCollection } from './_lib/db.js';

const GRADE_ORDER = ['Grade 06', 'Grade 07', 'Grade 08', 'Grade 09', 'Grade 10', 'Grade 11'];

function getQueryParam(req, name) {
  if (req.query && req.query[name] !== undefined) {
    return String(req.query[name]);
  }
  const url = new URL(req.url || '/', 'http://localhost');
  return url.searchParams.get(name) || '';
}

function getPaperOrder(paperNo = '') {
  const match = String(paperNo).match(/(\d+)/);
  return match ? Number.parseInt(match[1], 10) : 0;
}

function normalizeScores(doc) {
  if (Array.isArray(doc.scores) && doc.scores.length > 0) {
    return [...doc.scores].sort((a, b) => getPaperOrder(a.paperNo) - getPaperOrder(b.paperNo));
  }
  if (doc.marks !== undefined && doc.marks !== null && doc.marks !== '') {
    return [
      {
        paperNo: doc.lprTitle || 'LPR 01',
        marks: Number(doc.marks),
        remarks: doc.remarks || '',
        updatedAt: doc.updatedAt || doc.createdAt || null,
      },
    ];
  }
  return [];
}

function getLatestEntry(scores) {
  if (!scores.length) return null;
  return [...scores].sort((a, b) => {
    const orderDiff = getPaperOrder(b.paperNo) - getPaperOrder(a.paperNo);
    if (orderDiff !== 0) return orderDiff;
    return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
  })[0];
}

function serializeRecord(doc) {
  const scores = normalizeScores(doc);
  const latest = getLatestEntry(scores);

  return {
    id: doc._id.toString(),
    indexNo: doc.indexNo,
    name: doc.name,
    grade: doc.grade,
    institute: doc.institute || '',
    scores,
    marks: latest ? Number(latest.marks) : null,
    lprTitle: latest ? latest.paperNo : 'No LPR Yet',
    remarks: latest ? latest.remarks || '' : '',
    updatedAt: latest?.updatedAt || doc.updatedAt || doc.createdAt || null,
  };
}

async function generateUniqueIndex(collection) {
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const candidate = `NP${num}`;
    const exists = await collection.findOne({ indexNo: candidate });
    if (!exists) return candidate;
  }
  throw new Error('Could not generate a unique NPXXXX index number. Please try again.');
}

function validateStudentProfile(body, { allowAutoIndex = false } = {}) {
  const indexNo = String(body.indexNo || '').trim().toUpperCase();
  const name = String(body.name || '').trim();
  const grade = String(body.grade || '').trim();
  const institute = String(body.institute || '').trim();

  if (!indexNo && !allowAutoIndex) return { error: 'Index number is required.' };
  if (!name) return { error: 'Student name is required.' };
  if (!GRADE_ORDER.includes(grade)) {
    return { error: 'Please select a valid grade (Grade 06 – 11).' };
  }

  return { data: { indexNo, name, grade, institute } };
}

export default async function handler(req, res) {
  try {
    const collection = await getLprCollection();

    if (req.method === 'GET') {
      const indexQuery = getQueryParam(req, 'index').trim().toUpperCase();
      const gradeQuery = getQueryParam(req, 'grade').trim();

      const filter = {};
      if (gradeQuery && gradeQuery !== 'All') {
        filter.grade = gradeQuery;
      }

      const docs = await collection.find(filter).toArray();
      const records = docs.map(serializeRecord).sort((a, b) => {
        const gradeDiff = GRADE_ORDER.indexOf(a.grade) - GRADE_ORDER.indexOf(b.grade);
        if (gradeDiff !== 0) return gradeDiff;
        const marksA = a.marks ?? -1;
        const marksB = b.marks ?? -1;
        if (marksB !== marksA) return marksB - marksA;
        return a.indexNo.localeCompare(b.indexNo);
      });

      if (indexQuery) {
        const exactMatch = records.find((r) => r.indexNo.toUpperCase() === indexQuery);
        const partialMatches = records.filter((r) => r.indexNo.toUpperCase().includes(indexQuery));
        return sendJson(res, 200, {
          student: exactMatch || (partialMatches.length === 1 ? partialMatches[0] : null),
          matches: partialMatches,
          students: records,
        });
      }

      return sendJson(res, 200, { students: records });
    }

    const auth = verifyAdminRequest(req);
    if (!auth.ok) {
      return sendJson(res, 401, { error: auth.error });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);

      // Action 1: Add marks for an existing student without deleting previous paper marks
      if (body.action === 'add-mark') {
        const indexNo = String(body.indexNo || '').trim().toUpperCase();
        const paperNo = String(body.paperNo || '').trim();
        const remarks = String(body.remarks || '').trim();
        const marks = Number(body.marks);

        if (!indexNo) return sendJson(res, 400, { error: 'Please select a student index number.' });
        if (!paperNo) return sendJson(res, 400, { error: 'Please select an LPR paper number.' });
        if (Number.isNaN(marks) || marks < 0 || marks > 100) {
          return sendJson(res, 400, { error: 'Marks must be between 0 and 100.' });
        }

        const existingDoc = await collection.findOne({ indexNo });
        if (!existingDoc) {
          return sendJson(res, 404, { error: `Student "${indexNo}" not found. Add the student first.` });
        }

        const now = new Date().toISOString();
        const existingScores = normalizeScores(existingDoc);
        const normalizedMarks = Math.round(marks * 10) / 10;

        const existingIdx = existingScores.findIndex(
          (s) => s.paperNo.toUpperCase() === paperNo.toUpperCase()
        );

        if (existingIdx >= 0) {
          existingScores[existingIdx] = {
            paperNo,
            marks: normalizedMarks,
            remarks,
            updatedAt: now,
          };
        } else {
          existingScores.push({
            paperNo,
            marks: normalizedMarks,
            remarks,
            updatedAt: now,
          });
        }

        const sortedScores = existingScores.sort(
          (a, b) => getPaperOrder(a.paperNo) - getPaperOrder(b.paperNo)
        );
        const latest = getLatestEntry(sortedScores);

        const updatedDoc = await collection.findOneAndUpdate(
          { _id: existingDoc._id },
          {
            $set: {
              scores: sortedScores,
              marks: latest.marks,
              lprTitle: latest.paperNo,
              remarks: latest.remarks || '',
              updatedAt: now,
            },
          },
          { returnDocument: 'after' }
        );

        return sendJson(res, 200, { student: serializeRecord(updatedDoc) });
      }

      // Action 2: Register a new student (once) with auto-generated NPXXXX index
      const { error, data } = validateStudentProfile(body, { allowAutoIndex: true });
      if (error) return sendJson(res, 400, { error });

      if (!data.indexNo) {
        data.indexNo = await generateUniqueIndex(collection);
      } else {
        const existing = await collection.findOne({ indexNo: data.indexNo });
        if (existing) {
          data.indexNo = await generateUniqueIndex(collection);
        }
      }

      const now = new Date().toISOString();
      const doc = {
        ...data,
        scores: [],
        createdAt: now,
        updatedAt: now,
      };
      const result = await collection.insertOne(doc);
      return sendJson(res, 201, {
        student: serializeRecord({ ...doc, _id: result.insertedId }),
      });
    }

    if (req.method === 'PUT') {
      const body = await readJsonBody(req);
      const id = String(body.id || '').trim();
      if (!ObjectId.isValid(id)) {
        return sendJson(res, 400, { error: 'Valid student record ID is required.' });
      }

      const { error, data } = validateStudentProfile(body);
      if (error) return sendJson(res, 400, { error });

      const duplicate = await collection.findOne({
        indexNo: data.indexNo,
        _id: { $ne: new ObjectId(id) },
      });
      if (duplicate) {
        return sendJson(res, 409, {
          error: `Another student already uses index number "${data.indexNo}".`,
        });
      }

      const updatedAt = new Date().toISOString();
      const result = await collection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: { ...data, updatedAt } },
        { returnDocument: 'after' }
      );

      if (!result) {
        return sendJson(res, 404, { error: 'Student record not found.' });
      }

      return sendJson(res, 200, { student: serializeRecord(result) });
    }

    if (req.method === 'DELETE') {
      let id = getQueryParam(req, 'id').trim();
      if (!id) {
        const body = await readJsonBody(req);
        id = String(body.id || '').trim();
      }
      if (!ObjectId.isValid(id)) {
        return sendJson(res, 400, { error: 'Valid student record ID is required.' });
      }

      const result = await collection.deleteOne({ _id: new ObjectId(id) });
      if (result.deletedCount === 0) {
        return sendJson(res, 404, { error: 'Student record not found.' });
      }

      return sendJson(res, 200, { deleted: true, id });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    console.error('LPR API Error:', err);
    return sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
}
