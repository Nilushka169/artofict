import { ObjectId } from 'mongodb';
import { readJsonBody, sendJson, verifyAdminRequest } from './_lib/auth.js';
import { getLprCollection, getPaperClassCollection } from './_lib/db.js';

function getQueryParam(req, name) {
  if (req.query && req.query[name] !== undefined) {
    return String(req.query[name]);
  }
  const url = new URL(req.url || '/', 'http://localhost');
  return url.searchParams.get(name) || '';
}

function getTodaySriLanka() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function serializeRecord(doc, includeAdminFields = false) {
  const hasMarks = doc.marks !== null && doc.marks !== undefined;
  const base = {
    id: doc._id.toString(),
    date: doc.date,
    indexNo: doc.indexNo,
    name: doc.name,
    grade: doc.grade,
    institute: doc.institute || '',
    paperTitle: doc.paperTitle || 'Paper Class',
    scoredMarks:
      doc.scoredMarks !== null && doc.scoredMarks !== undefined
        ? Number(doc.scoredMarks)
        : hasMarks
        ? Number(doc.marks)
        : null,
    totalMarks:
      doc.totalMarks !== null && doc.totalMarks !== undefined
        ? Number(doc.totalMarks)
        : hasMarks
        ? 100
        : null,
    marks: hasMarks ? Number(doc.marks) : null,
    updatedAt: doc.updatedAt || doc.createdAt || null,
  };

  if (includeAdminFields) {
    base.attendance = doc.attendance || 'Present';
    base.payment = doc.payment || 'Paid';
  }

  return base;
}

export default async function handler(req, res) {
  try {
    const paperCol = await getPaperClassCollection();
    const studentsCol = await getLprCollection();

    if (req.method === 'GET') {
      const auth = verifyAdminRequest(req);
      const isAdmin = auth.ok;

      const dateFilter = getQueryParam(req, 'date').trim();
      const gradeFilter = getQueryParam(req, 'grade').trim();

      const query = {};
      if (dateFilter && dateFilter !== 'All') {
        query.date = dateFilter;
      }
      if (gradeFilter && gradeFilter !== 'All') {
        query.grade = gradeFilter;
      }

      const docs = await paperCol.find(query).toArray();

      // Normal users only see records that have marks added (never attendance/payment)
      let records = docs
        .map((d) => serializeRecord(d, isAdmin))
        .filter((r) => (isAdmin ? true : r.marks !== null && r.marks !== undefined));

      records.sort((a, b) => {
        const dateDiff = String(b.date || '').localeCompare(String(a.date || ''));
        if (dateDiff !== 0) return dateDiff;
        const marksA = a.marks ?? -1;
        const marksB = b.marks ?? -1;
        if (marksB !== marksA) return marksB - marksA;
        return a.indexNo.localeCompare(b.indexNo);
      });

      const allDocs = await paperCol.find({}, { projection: { date: 1, marks: 1 } }).toArray();
      const dateSet = new Set(
        allDocs
          .filter((d) => (isAdmin ? true : d.marks !== null && d.marks !== undefined))
          .map((d) => d.date)
          .filter(Boolean)
      );
      const dates = [...dateSet].sort((a, b) => b.localeCompare(a));

      return sendJson(res, 200, {
        records,
        dates,
        today: getTodaySriLanka(),
      });
    }

    const auth = verifyAdminRequest(req);
    if (!auth.ok) {
      return sendJson(res, 401, { error: auth.error });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const indexNo = String(body.indexNo || '').trim().toUpperCase();
      const date = String(body.date || getTodaySriLanka()).trim();
      const paperTitle = String(body.paperTitle || 'Paper Class').trim();
      const attendance = body.attendance === 'Absent' ? 'Absent' : 'Present';
      const payment = body.payment === 'Unpaid' ? 'Unpaid' : 'Paid';

      const rawScored = body.scoredMarks ?? body.marks;
      const hasScored = rawScored !== '' && rawScored !== null && rawScored !== undefined;
      const scoredMarks = hasScored ? Number(rawScored) : null;
      const totalMarks =
        body.totalMarks !== '' && body.totalMarks !== null && body.totalMarks !== undefined
          ? Number(body.totalMarks)
          : 100;

      if (!indexNo) return sendJson(res, 400, { error: 'Please select a student index.' });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return sendJson(res, 400, { error: 'Please select a valid date (YYYY-MM-DD).' });
      }
      if (hasScored) {
        if (Number.isNaN(totalMarks) || totalMarks <= 0) {
          return sendJson(res, 400, { error: 'Total marks must be greater than 0.' });
        }
        if (Number.isNaN(scoredMarks) || scoredMarks < 0 || scoredMarks > totalMarks) {
          return sendJson(res, 400, {
            error: `Scored marks must be between 0 and ${totalMarks}.`,
          });
        }
      }

      const percentageMarks =
        hasScored ? Math.round(((scoredMarks / totalMarks) * 100) * 10) / 10 : null;

      const student = await studentsCol.findOne({ indexNo });
      if (!student) {
        return sendJson(res, 404, {
          error: `Student "${indexNo}" not found. Register the student first.`,
        });
      }

      const now = new Date().toISOString();
      const payload = {
        date,
        indexNo: student.indexNo,
        name: student.name,
        grade: student.grade,
        institute: student.institute || '',
        paperTitle,
        scoredMarks: hasScored ? scoredMarks : null,
        totalMarks: hasScored ? totalMarks : null,
        marks: percentageMarks,
        attendance,
        payment,
        updatedAt: now,
      };

      const existing = await paperCol.findOne({ date, indexNo: student.indexNo });
      if (existing) {
        const updated = await paperCol.findOneAndUpdate(
          { _id: existing._id },
          { $set: payload },
          { returnDocument: 'after' }
        );
        return sendJson(res, 200, { record: serializeRecord(updated, true) });
      }

      const doc = { ...payload, createdAt: now };
      const result = await paperCol.insertOne(doc);
      return sendJson(res, 201, {
        record: serializeRecord({ ...doc, _id: result.insertedId }, true),
      });
    }

    if (req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const id = String(body.id || '').trim();
      if (!ObjectId.isValid(id)) {
        return sendJson(res, 400, { error: 'Valid record ID is required.' });
      }

      const updates = { updatedAt: new Date().toISOString() };
      if (body.date && /^\d{4}-\d{2}-\d{2}$/.test(String(body.date).trim())) {
        updates.date = String(body.date).trim();
      }
      if (body.paperTitle !== undefined) {
        updates.paperTitle = String(body.paperTitle || 'Paper Class').trim();
      }
      if (body.attendance === 'Present' || body.attendance === 'Absent') {
        updates.attendance = body.attendance;
      }
      if (body.payment === 'Paid' || body.payment === 'Unpaid') {
        updates.payment = body.payment;
      }
      if (body.scoredMarks !== undefined || body.marks !== undefined) {
        const rawScored = body.scoredMarks ?? body.marks;
        if (rawScored === '' || rawScored === null) {
          updates.scoredMarks = null;
          updates.totalMarks = null;
          updates.marks = null;
        } else {
          const scored = Number(rawScored);
          const total = body.totalMarks ? Number(body.totalMarks) : 100;
          if (Number.isNaN(total) || total <= 0 || Number.isNaN(scored) || scored < 0 || scored > total) {
            return sendJson(res, 400, { error: 'Invalid scored / total marks.' });
          }
          updates.scoredMarks = scored;
          updates.totalMarks = total;
          updates.marks = Math.round(((scored / total) * 100) * 10) / 10;
        }
      }

      const updated = await paperCol.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updates },
        { returnDocument: 'after' }
      );
      if (!updated) return sendJson(res, 404, { error: 'Record not found.' });

      return sendJson(res, 200, { record: serializeRecord(updated, true) });
    }

    if (req.method === 'DELETE') {
      const id = getQueryParam(req, 'id').trim();
      if (!ObjectId.isValid(id)) {
        return sendJson(res, 400, { error: 'Valid record ID is required.' });
      }

      const result = await paperCol.deleteOne({ _id: new ObjectId(id) });
      if (result.deletedCount === 0) {
        return sendJson(res, 404, { error: 'Record not found.' });
      }
      return sendJson(res, 200, { deleted: true, id });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    console.error('Paper Class API Error:', err);
    return sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
}
