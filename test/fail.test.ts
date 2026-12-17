import test from 'node:test';
import assert from 'node:assert/strict';
import { runScenario, termIndex } from '../src/utils/scenario.js';
import { SAMPLE_PROFILES } from '../src/data/sampleProfiles.js';
import { COURSE_MAP } from '../src/data/crcCurriculum.js';

const plan = (r: ReturnType<typeof runScenario>) => r.sim.semesters.map(s => s.courses.map(c => c.code));

for (const p of SAMPLE_PROFILES) {
  const base = runScenario(p, {});
  for (const code of new Set(plan(base).flat())) {
    test(`${p.name}: failing ${code} the first time means taking it twice`, () => {
      const r = runScenario(p, { failCourses: [code] });
      const terms = plan(r);
      assert.equal(terms.flat().filter(c => c === code).length, 2);
      assert.ok(termIndex(r.sim.graduationTerm) >= termIndex(base.sim.graduationTerm), 'failing never speeds things up');
      assert.equal(r.sim.majorPrepCompleteness, base.sim.majorPrepCompleteness);

      // Nothing that needs the course may be scheduled before the repeat is done.
      const repeat = terms.findLastIndex(t => t.includes(code));
      terms.forEach((t, i) => t.forEach(c => {
        if (COURSE_MAP.get(c)!.prerequisites.includes(code)) assert.ok(i > repeat, `${c} scheduled too early`);
      }));
    });
  }
}
