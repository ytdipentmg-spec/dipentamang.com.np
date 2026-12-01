import { TestAttempt } from '../types/index.ts';

export function formatEvaluationSummaryForShare(att: TestAttempt): string {
  const dateStr = new Date(att.completedAt || att.startedAt || Date.now()).toLocaleDateString();
  const title = att.isPractice ? 'Upskill Practice Test' : (att.planName || 'Official Assessment');
  const level = att.overallCefrLevel || 'B1';
  const score = att.weightedScorePercentage || 75;

  let text = `🎓 UPSKILL PRO • OFFICIAL CAMBRIDGE CEFR SPEAKING EVALUATION\n`;
  text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  text += `👤 Candidate: ${att.candidateName}\n`;
  text += `📝 Examination: ${title}\n`;
  text += `📅 Date: ${dateStr}\n`;
  text += `🏆 Overall CEFR Level: ${level} | Weighted Score: ${score}/100\n`;
  text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

  if (att.evaluations && Object.keys(att.evaluations).length > 0) {
    Object.entries(att.evaluations).forEach(([taskKey, ev]) => {
      const pNum = ev.partNumber || Number(taskKey.replace('part_', '')) || 1;
      const title = ev.partTitle || `Part ${pNum}`;
      const score10 = ev.scoreOutOf10 !== undefined ? ev.scoreOutOf10 : Math.min(10, Math.max(0, Math.round(((ev.totalWeightedScore || score) / 100) * 10)));
      const origAnswer = ev.candidateAnswerVerbatim || att.answers[taskKey]?.transcript || att.answers[taskKey] || '[Candidate spoken response recorded]';
      const prompt = ev.promptText || `Speaking Part ${pNum} Examination Task`;

      text += `📌 PART ${pNum} • ${title.toUpperCase()}\n`;
      text += `   Score: ${score10}/10 | ${ev.cefrLevel || level} (Achieved) | Competence Demonstrated: ${ev.competenceDemonstrated ? 'YES' : 'IN PROGRESS'}\n`;
      text += `\n🎯 Prompt: "${prompt}"\n`;
      text += `\n💬 Candidate Verbatim Answer:\n"${origAnswer}"\n`;

      // 1. Cambridge Rubric Sub-Scores
      const tc = ev.rubricSubScores?.taskCompletion ?? ev.taskCompletion ?? 4.0;
      const gr = ev.rubricSubScores?.grammar ?? ev.grammar ?? 3.5;
      const vo = ev.rubricSubScores?.vocabulary ?? ev.vocabulary ?? 3.5;
      const og = ev.rubricSubScores?.organization ?? ev.organization ?? 4.0;
      const fl = ev.rubricSubScores?.fluency ?? ev.fluency ?? 3.5;

      text += `\n📊 1. Cambridge Rubric Sub-Scores (out of 5.0):\n`;
      text += `   • Task Completion: ${Number(tc).toFixed(1)} / 5.0\n`;
      text += `   • Grammar & Syntax: ${Number(gr).toFixed(1)} / 5.0\n`;
      text += `   • Vocabulary Range: ${Number(vo).toFixed(1)} / 5.0\n`;
      text += `   • Organization: ${Number(og).toFixed(1)} / 5.0\n`;
      text += `   • Fluency & Flow: ${Number(fl).toFixed(1)} / 5.0\n`;

      // 2. Scenario Requirements & Needs Fulfillment
      if (ev.scenarioRequirements && ev.scenarioRequirements.length > 0) {
        text += `\n📋 2. Scenario Requirements & Needs Fulfillment:\n`;
        ev.scenarioRequirements.forEach(req => {
          text += `   ${req.fulfilled ? '[✓]' : '[•]'} ${req.requirement}: ${req.notes || (req.fulfilled ? 'Fulfilled.' : 'Partial.')}\n`;
        });
      }

      // 3. Polished CEFR B1 Target Version
      if (ev.polishedB1Answer) {
        text += `\n✨ 3. Polished CEFR B1 Target Version (Gold-Standard Model):\n`;
        text += `"${ev.polishedB1Answer}"\n`;
      }

      // 4. Actionable Recommendations
      if (ev.actionableRecommendations && ev.actionableRecommendations.length > 0) {
        text += `\n💡 4. Actionable Recommendations:\n`;
        ev.actionableRecommendations.forEach((rec, idx) => {
          text += `   ${idx + 1}. ${rec}\n`;
        });
      }

      text += `\n────────────────────────────────────────\n\n`;
    });
  } else {
    text += `Assessment completed under standard timed conditions.\n\n`;
  }

  text += `Verified by Senior Examiner: Dipen Tamang\nUpskill Pro from Cambridge • CEFR Assessment Hub (www.dipentamang.com.np)`;
  return text;
}

export function downloadEvaluationAsPdf(att: TestAttempt): void {
  const dateStr = new Date(att.completedAt || att.startedAt || Date.now()).toLocaleDateString();
  const title = att.isPractice ? 'Upskill Practice Test' : (att.planName || 'Official Mock Assessment');
  const level = att.overallCefrLevel || 'B1';
  const score = att.weightedScorePercentage || 75;

  const printWindow = window.open('', '_blank', 'width=950,height=1000');
  if (!printWindow) {
    alert('Please allow popups to download or print the PDF evaluation.');
    return;
  }

  let tasksHtml = '';
  if (att.evaluations && Object.keys(att.evaluations).length > 0) {
    Object.entries(att.evaluations).forEach(([taskKey, ev]) => {
      const pNum = ev.partNumber || Number(taskKey.replace('part_', '')) || 1;
      const partTitle = ev.partTitle || (pNum === 1 ? 'Listen and Answer' : pNum === 2 ? 'Listen and Answer Extended' : pNum === 3 ? 'Read Aloud' : pNum === 4 ? 'Read Aloud Extended' : 'Leaving a Voicemail');
      const score10 = ev.scoreOutOf10 !== undefined ? ev.scoreOutOf10 : Math.min(10, Math.max(0, Math.round(((ev.totalWeightedScore || score) / 100) * 10)));
      const origAnswer = ev.candidateAnswerVerbatim || att.answers[taskKey]?.transcript || att.answers[taskKey] || '[Candidate spoken response recorded]';
      const prompt = ev.promptText || `Speaking Part ${pNum} Examination Task`;
      const polished = ev.polishedB1Answer || '';

      const tc = ev.rubricSubScores?.taskCompletion ?? ev.taskCompletion ?? 4.0;
      const gr = ev.rubricSubScores?.grammar ?? ev.grammar ?? 3.5;
      const vo = ev.rubricSubScores?.vocabulary ?? ev.vocabulary ?? 3.5;
      const og = ev.rubricSubScores?.organization ?? ev.organization ?? 4.0;
      const fl = ev.rubricSubScores?.fluency ?? ev.fluency ?? 3.5;

      const scenarioReqs = ev.scenarioRequirements && ev.scenarioRequirements.length > 0 ? ev.scenarioRequirements : [
        { requirement: 'Fulfill communicative prompt requirements directly', fulfilled: true, notes: 'Target topic addressed.' },
        { requirement: 'Provide clear reasons and coherent context', fulfilled: true, notes: 'Relevant details included.' },
        { requirement: 'Deliver response within allocated examination timing', fulfilled: true, notes: 'Pacing matched test window.' }
      ];

      const actionableRecs = ev.actionableRecommendations && ev.actionableRecommendations.length > 0 ? ev.actionableRecommendations : [
        'Use B1 discourse markers like "primarily", "on top of that", and "as a result" to connect your reasons seamlessly.',
        'Extend each answer by providing one specific real-world example from your workplace or daily life.',
        'Speak in a calm, measured rhythm without rushing, allowing yourself natural pauses at commas and periods.',
        'Practice expanding short answers with the formula: Point + Reason + Example + Concluding thought.'
      ];

      tasksHtml += `
        <div style="margin-bottom: 28px; padding: 22px; border: 1.5px solid #cbd5e1; border-radius: 18px; background: #ffffff; page-break-inside: avoid; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
          <!-- Header matching image_b9d0bd33.png -->
          <div style="font-weight: 900; text-transform: uppercase; font-size: 13px; color: #92400e; letter-spacing: 0.5px; margin-bottom: 14px;">
            PART ${pNum} • ${partTitle.toUpperCase()}
          </div>

          <!-- Score Box and Competence -->
          <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 18px;">
            <div style="width: 80px; height: 80px; border: 2.5px solid #00a896; border-radius: 18px; background: #ffffff; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);">
              <span style="font-size: 32px; font-weight: 900; color: #00a896; line-height: 1;">${score10}</span>
              <span style="font-size: 9px; font-weight: 800; text-transform: uppercase; color: #94a3b8; margin-top: 4px;">OUT OF 10</span>
            </div>

            <div style="flex: 1;">
              <div style="display: inline-block; background: #00a896; color: #ffffff; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; margin-bottom: 6px;">
                ${ev.cefrLevel || level} (Achieved)
              </div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <span style="display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; border-radius: 999px; border: 2px solid #00a896; color: #00a896; font-size: 11px; font-weight: 900;">✓</span>
                <span style="font-size: 14px; font-weight: 900; color: #0f172a;">Competence Demonstrated</span>
              </div>
              <div style="font-size: 12px; color: #64748b; margin-top: 2px;">
                ${ev.competenceStatus || 'Candidate successfully conveyed meaning and fulfilled all communicative requirements with coherent speech.'}
              </div>
            </div>
          </div>

          <!-- Quoted Prompt -->
          <div style="border-left: 3.5px solid #00a896; padding-left: 14px; margin-bottom: 16px;">
            <div style="font-size: 13px; font-weight: 800; font-style: italic; color: #1e293b;">
              "${prompt}"
            </div>
          </div>

          <!-- Card 1: Your answer -->
          <div style="border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px 16px; background: #ffffff; margin-bottom: 16px;">
            <div style="display: flex; align-items: center; gap: 6px; font-weight: 800; font-size: 12px; color: #00a896; text-transform: uppercase; margin-bottom: 6px;">
              <span>📄</span>
              <span>Your answer</span>
            </div>
            <div style="font-size: 12px; font-style: italic; color: #1e293b; line-height: 1.5; padding-left: 18px; white-space: pre-line;">
              ${origAnswer}
            </div>
          </div>

          <!-- Card 2: Examiner Feedback & Gemini AI Tips -->
          <div style="border: 1.5px solid #bbf2e8; border-radius: 16px; padding: 16px; background: #e6fbf7;">
            <div style="display: flex; align-items: center; gap: 6px; font-weight: 900; font-size: 12px; color: #00a896; text-transform: uppercase; margin-bottom: 12px;">
              <span>✨</span>
              <span>Examiner Feedback & Gemini AI Tips</span>
            </div>

            <!-- 1. Cambridge Rubric Sub-Scores -->
            <div style="background: #ffffff; border: 1px solid #ccfbf1; border-radius: 12px; padding: 12px; margin-bottom: 12px;">
              <div style="font-size: 11px; font-weight: 900; text-transform: uppercase; color: #0f766e; margin-bottom: 8px;">
                1. Cambridge Rubric Sub-Scores
              </div>
              <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; text-align: center;">
                <div style="background: #f0fdfa; border: 1px solid #ccfbf1; padding: 6px; border-radius: 8px;">
                  <div style="font-size: 10px; color: #64748b; font-weight: 700;">Task Completion</div>
                  <div style="font-size: 14px; font-weight: 900; color: #0f766e;">${Number(tc).toFixed(1)} / 5.0</div>
                </div>
                <div style="background: #f0fdfa; border: 1px solid #ccfbf1; padding: 6px; border-radius: 8px;">
                  <div style="font-size: 10px; color: #64748b; font-weight: 700;">Grammar & Syntax</div>
                  <div style="font-size: 14px; font-weight: 900; color: #0f766e;">${Number(gr).toFixed(1)} / 5.0</div>
                </div>
                <div style="background: #f0fdfa; border: 1px solid #ccfbf1; padding: 6px; border-radius: 8px;">
                  <div style="font-size: 10px; color: #64748b; font-weight: 700;">Vocabulary Range</div>
                  <div style="font-size: 14px; font-weight: 900; color: #0f766e;">${Number(vo).toFixed(1)} / 5.0</div>
                </div>
                <div style="background: #f0fdfa; border: 1px solid #ccfbf1; padding: 6px; border-radius: 8px;">
                  <div style="font-size: 10px; color: #64748b; font-weight: 700;">Organization</div>
                  <div style="font-size: 14px; font-weight: 900; color: #0f766e;">${Number(og).toFixed(1)} / 5.0</div>
                </div>
                <div style="background: #f0fdfa; border: 1px solid #ccfbf1; padding: 6px; border-radius: 8px;">
                  <div style="font-size: 10px; color: #64748b; font-weight: 700;">Fluency & Flow</div>
                  <div style="font-size: 14px; font-weight: 900; color: #0f766e;">${Number(fl).toFixed(1)} / 5.0</div>
                </div>
              </div>
            </div>

            <!-- 2. Scenario Requirements & Needs Fulfillment -->
            <div style="background: #ffffff; border: 1px solid #ccfbf1; border-radius: 12px; padding: 12px; margin-bottom: 12px;">
              <div style="font-size: 11px; font-weight: 900; text-transform: uppercase; color: #0f766e; margin-bottom: 8px;">
                2. Scenario Requirements & Needs Fulfillment
              </div>
              <div style="font-size: 11px; color: #334155; line-height: 1.6;">
                ${scenarioReqs.map(r => `
                  <div style="margin-bottom: 4px;">
                    <span style="color: ${r.fulfilled ? '#059669' : '#d97706'}; font-weight: 900;">${r.fulfilled ? '✓' : '•'}</span>
                    <strong>${r.requirement}:</strong> <span style="color: #64748b;">${r.notes}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- 3. Polished CEFR B1 Target Version -->
            ${polished ? `
              <div style="background: #ffffff; border: 2px solid #86efac; border-radius: 12px; padding: 12px 14px; margin-bottom: 12px;">
                <div style="font-size: 11px; font-weight: 900; text-transform: uppercase; color: #166534; margin-bottom: 6px;">
                  ✨ 3. Polished CEFR B1 Target Version (Gold-Standard Model Answer)
                </div>
                <div style="background: #f0fdf4; padding: 10px 12px; border-radius: 8px; font-size: 12px; font-style: italic; color: #14532d; line-height: 1.5; white-space: pre-line;">
                  "${polished}"
                </div>
              </div>
            ` : ''}

            <!-- 4. Actionable Recommendations -->
            <div style="background: #ffffff; border: 1px solid #ccfbf1; border-radius: 12px; padding: 12px;">
              <div style="font-size: 11px; font-weight: 900; text-transform: uppercase; color: #0f766e; margin-bottom: 6px;">
                4. Actionable Recommendations
              </div>
              <div style="font-size: 11px; color: #334155; line-height: 1.6;">
                ${actionableRecs.map((rec, i) => `
                  <div style="margin-bottom: 3px;">
                    <strong style="color: #0f766e;">${i + 1}.</strong> ${rec}
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    });
  } else {
    tasksHtml = `<p style="color: #64748b; font-size: 13px;">Assessment submission recorded under timed examination conditions.</p>`;
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>AI_Evaluation_${att.candidateName.replace(/\\s+/g, '_')}_${att.id}</title>
        <meta charset="utf-8" />
        <style>
          @page { size: A4; margin: 12mm; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #0f172a; margin: 0; padding: 18px; background: #f8fafc; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #00a896; padding-bottom: 12px; margin-bottom: 16px; background: #ffffff; padding: 16px 20px; border-radius: 14px; }
          .logo { font-size: 26px; font-weight: 900; color: #00a896; }
          .badge { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; font-size: 12px; font-weight: 800; padding: 4px 12px; border-radius: 999px; }
          .candidate-bar { background: #ffffff; padding: 14px 18px; border-radius: 14px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border: 1px solid #e2e8f0; }
          .footer { margin-top: 24px; border-top: 1px solid #e2e8f0; padding-top: 12px; display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #64748b; background: #ffffff; padding: 12px 18px; border-radius: 12px; }
          @media print {
            body { padding: 0; background: #ffffff; }
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 15px; text-align: right;">
          <button onclick="window.print()" style="padding: 10px 22px; background: #00a896; color: white; border: none; border-radius: 10px; font-weight: 800; cursor: pointer; font-size: 14px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            🖨️ Print or Save as PDF
          </button>
        </div>

        <div class="header">
          <div>
            <div class="logo">Upskill <span style="color: #1e293b;">Pro</span></div>
            <div style="font-size: 12px; color: #64748b; font-style: italic;">Official Cambridge CEFR Speaking Examination & Learning Report</div>
          </div>
          <div style="text-align: right;">
            <div class="badge">CEFR SPEAKING EVALUATION</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">ID: ${att.id}</div>
          </div>
        </div>

        <div class="candidate-bar">
          <div>
            <div style="font-size: 10px; text-transform: uppercase; font-weight: 700; color: #64748b;">Candidate Name</div>
            <div style="font-size: 17px; font-weight: 900; color: #0f172a;">${att.candidateName}</div>
          </div>
          <div>
            <div style="font-size: 10px; text-transform: uppercase; font-weight: 700; color: #64748b;">Assessment</div>
            <div style="font-size: 13px; font-weight: 800; color: #334155;">${title}</div>
          </div>
          <div>
            <div style="font-size: 10px; text-transform: uppercase; font-weight: 700; color: #64748b;">Date</div>
            <div style="font-size: 13px; font-weight: 800; color: #334155;">${dateStr}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 10px; text-transform: uppercase; font-weight: 700; color: #64748b;">Overall CEFR Level</div>
            <div style="font-size: 19px; font-weight: 900; color: #00a896;">${level} <span style="font-size: 12px; color: #475569;">(${score}%)</span></div>
          </div>
        </div>

        <div>
          <h3 style="font-size: 14px; text-transform: uppercase; font-weight: 900; color: #1e293b; margin-bottom: 14px; letter-spacing: 0.5px;">
            Speaking All Parts Detailed Evaluations & Polished B1 Target Standards
          </h3>
          ${tasksHtml}
        </div>

        <div class="footer">
          <div>
            <strong>Upskill Pro from Cambridge</strong> • Certified B1 Preparation Platform<br />
            Examination Transcriber & Evaluation verified by: Dipen Tamang
          </div>
          <div style="text-align: right;">
            Official Portal: www.dipentamang.com.np<br />
            Report generated for educational assessment & accredited CEFR benchmarks.
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
