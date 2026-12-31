# 肌骨超音波報告產生器

**繁體中文** | [English](#english)

單一離線 HTML：選部位和左右側，標記各結構正常或異常，產生英文超音波報告與介入處置紀錄。

- **使用**：下載 `msk-us-report.html`，用瀏覽器開啟。
- **修改**：改 `src/` 後執行 `node build.js`，測試沒過不會輸出。
- **資料**：不會上傳病人資料。

參考值與器材標示的來源代號：J = Jacobson, *Fundamentals of Musculoskeletal Ultrasound* 4e；M = Malanga 2014；R = Resteghini 2017。

⚠️ 參考值、針具和劑量只是作者整理的提示，不是醫療建議；內容可能有誤，臨床決定由醫師負責。

---

<a id="english"></a>

# Musculoskeletal Ultrasound Report Builder

An offline, single-file web page for writing musculoskeletal ultrasound reports in English. Choose a region and side, mark each structure as normal or abnormal, add measurements, and copy the finished report into a hospital information system. It also writes procedure notes for ultrasound-guided interventions.

> **Language:** the generated reports are in English. The interface is mainly in Traditional Chinese.

### Example

Excerpt generated from a fictional test case:

```text
Examination: Ultrasound of the right shoulder, complete
Indication: Shoulder pain.

There is a focal full-thickness tear of the anterior, distal insertional
supraspinatus tendon, measuring 10 x 15 mm (short axis x long axis), with
12 mm of tendon retraction.

1. Focal full-thickness tear of the right supraspinatus tendon (10 x 15 mm,
   12 mm retraction) with background tendinosis.
2. Right subacromial-subdeltoid bursitis.
```

### Features

**Diagnostic reports**
- 11 sections: shoulder, elbow, wrist, finger, hip, knee, ankle, forefoot, thigh and calf, peripheral nerves and soft tissue.
- 138 structures and 48 types of findings, with location, severity, measurements and Doppler details where relevant.
- Builds Examination, Indication, Technique, Findings, Impression and Recommendation sections.
- Several regions or both sides can be combined in one report.

**Procedure notes**
- 113 ultrasound-guided targets in 11 sections, including the spine.
- Covers injection, aspiration, fenestration, calcific lavage, hydrodissection, capsular distension, high-volume injection, nerve block, A1 pulley release and biopsy.
- Reference boxes list approaches, equipment and cautions.
- A diagnostic examination and a procedure can share one report.

**Safeguards against over-reporting**
- Nothing is marked normal until the user marks it.
- If a required structure is missing, the examination is described as limited and the structure is listed under "Not evaluated".
- Consent, time-out, needle-tip confirmation, image storage and drug doses are never filled in by default.

**Workflow**
- One button copies the whole report.
- Reusable report and procedure templates, plus saved clinic preferences.
- A change list for noting improvements to make.

### Getting started

1. Download [`msk-us-report.html`](msk-us-report.html).
2. Open it in a modern browser. No installation, account or internet connection is needed.
3. Choose the region and side, then record each structure examined.
4. Review the report and its reminders, make any corrections, and copy it.

### Privacy

- The downloaded page does not send patient data anywhere, and the current report is not saved. Copy it before refreshing or closing the page.
- Settings, templates and the change list are stored in the local browser. **Do not put patient identifiers in them.**
- The code includes optional syncing of settings, templates and the change list. It works only when the page is hosted as a Claude artifact, not when the downloaded file is opened.

### Development

Requires Node.js; there are no package dependencies.

```bash
node build.js
```

This runs the report tests, then writes `msk-us-report.html`. If a test fails, no file is written.

| Path | Purpose |
|---|---|
| `src/app.html` | Page, styles and interface logic |
| `src/config.js` | Regions, structures and wording of findings |
| `src/report.js` | Diagnostic report engine |
| `src/procs.js` | Procedure targets and procedure note engine |
| `test/report.test.js` | Checks every structure and finding, plus complete sample reports |

### Reference codes

Reference values and equipment notes use these source codes:

- **J**: Jacobson, *Fundamentals of Musculoskeletal Ultrasound*, 4th ed.
- **M**: Malanga 2014
- **R**: Resteghini 2017

### Disclaimer

This is a documentation aid, not a medical device or medical advice. Reference values, equipment and doses were compiled by the author and may contain errors. The operator is responsible for the examination, all clinical decisions and the final report.
