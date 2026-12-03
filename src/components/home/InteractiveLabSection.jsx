import { useState } from 'react';
import { Binary, Cpu } from 'lucide-react';
import './InteractiveLabSection.css';

const GATES = {
  AND: (a, b) => (a && b ? 1 : 0),
  OR: (a, b) => (a || b ? 1 : 0),
  NOR: (a, b) => (a + b ? 1 : 0),
  NAND: (a, b) => (!(a && b) ? 1 : 0),
};

const TRUTH_ROWS = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];

export default function InteractiveLabSection() {
  const [activeTab, setActiveTab] = useState('gates');
  const [gate, setGate] = useState('AND');
  const [inputA, setInputA] = useState(1);
  const [inputB, setInputB] = useState(0);
  const [decimalValue, setDecimalValue] = useState('42');

  const output = GATES[gate](inputA, inputB);
  const parsedNum = Math.max(0, Math.min(255, Number.parseInt(decimalValue || '0', 10) || 0));
  const binaryString = parsedNum.toString(2).padStart(8, '0');

  return (
    <section id="lab" className="section section-subtle">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Cpu size={14} />
            <span>Interactive O/L ICT Lab</span>
          </div>
          <h2 className="section-title">wms <span className="hero__title-accent">ICT</span> bf.k .kakd wdldrh w;aú¢kak</h2>
          <p className="section-subtitle">
            w÷rl w;m; .dk lg mdvï l%u fjkqjg ;¾lkh" is;Su mqreÿ lrk wfmka ish¨ isiqka i|yd m%dfhda.slj oekqu idïm,h my;ska
          </p>
        </div>

        <div className="lab-card">
          <div className="lab-card__tabs">
            <button
              type="button"
              className={`lab-tab ${activeTab === 'gates' ? 'lab-tab--active' : ''}`}
              onClick={() => setActiveTab('gates')}
            >
              <Cpu size={20} />
              <span>බූලියානු තාර්කික ද්වාර</span>
            </button>
            <button
              type="button"
              className={`lab-tab ${activeTab === 'binary' ? 'lab-tab--active' : ''}`}
              onClick={() => setActiveTab('binary')}
            >
              <Binary size={16} />
              <span>දශමය → ද්වීමය පරිවර්තන</span>
            </button>
          </div>

          <div className="lab-card__body">
            {activeTab === 'gates' ? (
              <div className="gate-lab">
                <div>
                  <div className="gate-selector">
                    {Object.keys(GATES).map((g) => (
                      <button
                        key={g}
                        type="button"
                        className={`gate-pill ${gate === g ? 'gate-pill--active' : ''}`}
                        onClick={() => setGate(g)}
                      >
                        {g}
                      </button>
                    ))}
                  </div>

                  <div className="gate-circuit">
                    <div className="gate-inputs">
                      <button
                        type="button"
                        className={`bit-toggle ${inputA === 1 ? 'bit-toggle--on' : ''}`}
                        onClick={() => setInputA((v) => (v === 1 ? 0 : 1))}
                      >
                        <span>ආදානය A</span>
                        <span className="bit-badge">{inputA}</span>
                      </button>
                      <button
                        type="button"
                        className={`bit-toggle ${inputB === 1 ? 'bit-toggle--on' : ''}`}
                        onClick={() => setInputB((v) => (v === 1 ? 0 : 1))}
                      >
                        <span>ආදානය B</span>
                        <span className="bit-badge">{inputB}</span>
                      </button>
                    </div>

                    <div className="gate-box">{gate}</div>

                    <div className="gate-output">
                      <div
                        className={`gate-output__bulb ${output === 1 ? 'gate-output__bulb--on' : ''}`}
                      >
                        {output}
                      </div>
                      <span className="gate-output__label">Output</span>
                    </div>
                  </div>
                </div>

                <div>
                  <table className="truth-table" aria-label={`${gate} Gate Truth Table`}>
                    <thead>
                      <tr>
                        <th>A</th>
                        <th>B</th>
                        <th>Output</th>
                      </tr>
                    </thead>
                    <tbody>
                      {TRUTH_ROWS.map(([a, b]) => {
                        const isMatch = a === inputA && b === inputB;
                        return (
                          <tr key={`${a}-${b}`} className={isMatch ? 'is-active' : ''}>
                            <td>{a}</td>
                            <td>{b}</td>
                            <td>{GATES[gate](a, b)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="binary-lab">
                <div className="binary-input-wrap">
                  <label htmlFor="decimal-input">Enter a Decimal Number (0 – 255)</label>
                  <input
                    id="decimal-input"
                    type="number"
                    min="0"
                    max="255"
                    className="binary-input"
                    value={decimalValue}
                    onChange={(e) => setDecimalValue(e.target.value)}
                  />
                </div>
                <div className="binary-output">
                  <div className="binary-output__label">8-Bit Binary Representation</div>
                  <div className="binary-output__value">{binaryString}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
