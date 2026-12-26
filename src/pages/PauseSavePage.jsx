import { useEffect, useRef, useState } from "react";
import { Asset, Button } from "../components/AuthUI";
import { BottomNav } from "./WorksPages";
import "../PauseSave.css";

const steps = ["Capture Depth", "Context", "Preview", "Complete"];
const depths = [
  {
    kind: "Quick",
    title: "Quick (빠른 기록)",
    summary: "Progress",
    hint: "잠깐 자리를 비우거나 가볍게 적고 싶을 때",
  },
  {
    kind: "Standard",
    title: "Standard (표준 기록)",
    summary: "Progress + Next Action",
    hint: "오늘 작업을 마무리하며 다음 할 일을 적을 때",
  },
  {
    kind: "Detailed",
    title: "Detailed (상세 기록)",
    summary: "Progress + Thought + Unresolved\n+ Next Action",
    hint: "길게 쉬거나 복잡한 맥락을 남겨야 할 때",
  },
];
const fields = [
  {
    key: "progress",
    title: "Progress (진행 상황)",
    preview: "Progress | 진행 상황",
    placeholder: "작업을 어디까지 진행했나요?",
  },
  {
    key: "thought",
    title: "Thought (생각/메모)",
    preview: "Thought | 생각/메모",
    placeholder: "지금 어떤 생각을 하고 있나요?",
  },
  {
    key: "decision",
    title: "Unresolved Decisions (미결 결정)",
    preview: "Unresolved Decisions | 미결 결정",
    placeholder: "아직 정하지 못한 것은 무엇인가요?",
  },
  {
    key: "next",
    title: "Next Action (다음 행동)",
    preview: "Next Action | 다음 행동",
    placeholder: "돌아오면 가장 먼저 무엇을 할까요?",
  },
  {
    key: "memo",
    title: "메모 (선택)",
    preview: "메모",
    placeholder: "하고 싶은 말을 자유롭게 작성해 보세요",
  },
];
const allowed = {
  Quick: ["progress", "memo"],
  Standard: ["progress", "next", "memo"],
  Detailed: fields.map((field) => field.key),
};
const draftInitial = {
  kind: "",
  progress: "",
  thought: "",
  decision: "",
  next: "",
  memo: "",
};
const dateText = (now) =>
  now.toLocaleDateString("sv-SE").replaceAll("-", ".") +
  " " +
  now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
function Progress({ step }) {
  return (
    <div className="ps-progress" aria-label={"단계 " + step + " / 4"}>
      <div className="ps-progress-grid">
        {steps.map((label, i) => (
          <div
            className={
              "ps-progress-part" +
              (i + 1 === step ? " current" : "") +
              (i + 1 <= step ? " done" : "")
            }
            key={label}
            aria-current={i + 1 === step ? "step" : undefined}
          >
            <span>{label}</span>
            <i />
          </div>
        ))}
      </div>
      <p>{step} / 4</p>
    </div>
  );
}
function DepthBadge({ kind }) {
  return <span className={"ps-badge " + kind.toLowerCase()}>{kind}</span>;
}

export default function PauseSavePage({ onClose, onSave, navigate }) {
  const [step, setStep] = useState(1),
    [draft, setDraft] = useState(draftInitial);
  const [timestamp, setTimestamp] = useState(null),
    [editingDecision, setEditingDecision] = useState(false);
  const [decisionDraft, setDecisionDraft] = useState("");
  const contentRef = useRef(null),
    successButton = useRef(null),
    saving = useRef(false),
    pending = useRef(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const ready = Boolean(
    draft.progress.trim() && (draft.kind === "Quick" || draft.next.trim()),
  );
  const shownFields = fields.filter((f) =>
    allowed[draft.kind]?.includes(f.key),
  );
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
    if (step === 4) successButton.current?.focus();
  }, [step]);
  const update = (key, value) =>
    setDraft((prev) => ({ ...prev, [key]: value }));
  function cycleDepth() {
    setDraft((prev) => {
      const index = depths.findIndex((depth) => depth.kind === prev.kind);
      return { ...prev, kind: depths[(index + 1) % depths.length].kind };
    });
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }
  function openPreview() {
    if (!ready) return;
    setTimestamp(new Date());
    setStep(3);
  }
  async function save() {
    if (saving.current || !ready || editingDecision) return;
    const values = Object.fromEntries(
      fields
        .map(({ key }) => [key, draft[key].trim()])
        .filter(([, value]) => value),
    );
    const body = { kind: draft.kind.toUpperCase(), ...values };
    // 같은 내용을 재시도할 때는 같은 키를 사용
    const text = JSON.stringify(body);
    if (pending.current?.text !== text)
      pending.current = { text, key: crypto.randomUUID() };
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      await onSave(body, pending.current.key);
      setStep(4);
    } catch (e) {
      setError(e.message);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }
  function back() {
    if (saving.current) return;
    if (step === 1) onClose();
    else if (step < 4) {
      setEditingDecision(false);
      setStep(step - 1);
    }
  }
  return (
    <main className="ps-screen tab-screen">
      <header className="ps-header" inert={step === 4}>
        <button type="button" aria-label="뒤로 가기" onClick={back}>
          <Asset folder="works" file="924cb81904ce3441" />
        </button>
        <h1>Pause &amp; Save</h1>
      </header>
      <Progress step={step} />
      <div className="ps-content" ref={contentRef} inert={step === 4}>
        {step === 1 ? (
          <>
            <div className="ps-heading">
              <h2>얼마나 자세히 남길까요?</h2>
              <p>기록 깊이를 선택해 주세요.</p>
            </div>
            <div className="ps-depths" role="radiogroup" aria-label="기록 깊이">
              {depths.map(({ kind, title, summary, hint }) => (
                <label
                  className={
                    "ps-depth" +
                    (draft.kind === kind
                      ? " selected"
                      : draft.kind
                        ? " non-selected"
                        : "")
                  }
                  key={kind}
                >
                  <input
                    type="radio"
                    name="capture-depth"
                    value={kind}
                    checked={draft.kind === kind}
                    onChange={() => update("kind", kind)}
                  />
                  <div className="ps-depth-copy">
                    <strong>{title}</strong>
                    <span>{summary}</span>
                    <p>{hint}</p>
                  </div>
                </label>
              ))}
            </div>
          </>
        ) : step === 2 ? (
          <>
            <div className="ps-heading">
              <div className="ps-title-row">
                <h2>현재 상태를 기록해 주세요</h2>
                <DepthBadge kind={draft.kind} />
              </div>
              <p>작업 내용을 자유롭게 기록할 수 있어요.</p>
            </div>
            <div className="ps-fields">
              {shownFields.map((f, i) => (
                <label key={f.key} htmlFor={"ps-" + f.key}>
                  {f.key === "memo" ? f.title : i + 1 + ". " + f.title}
                  <textarea
                    maxLength={2000}
                    id={"ps-" + f.key}
                    value={draft[f.key]}
                    onChange={(e) => update(f.key, e.target.value)}
                    placeholder={f.placeholder}
                    rows={2}
                  />
                </label>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2 className="ps-preview-title">체크포인트 미리보기</h2>
            <div className="ps-preview-heading">
              <strong>
                체크포인트 | {timestamp ? dateText(timestamp) : ""}
              </strong>
              <DepthBadge kind={draft.kind} />
            </div>
            <div className="ps-preview-notes">
              {fields.map(({ key, preview, placeholder }) => (
                <div className="ps-preview-note" key={key}>
                  <span>{preview}</span>
                  {key === "decision" && editingDecision ? (
                    <div className="ps-inline-edit">
                      <textarea
                        maxLength={2000}
                        aria-label="미결 결정"
                        value={decisionDraft}
                        onChange={(e) => setDecisionDraft(e.target.value)}
                        placeholder={placeholder}
                      />
                      <button
                        className="ws-outline-small"
                        onClick={() => {
                          update("decision", decisionDraft);
                          setEditingDecision(false);
                        }}
                      >
                        완료
                      </button>
                    </div>
                  ) : (
                    <div className="ps-note-row">
                      <p className={!draft[key].trim() ? "muted" : ""}>
                        {draft[key].trim() || "기록 없음"}
                      </p>
                      {key === "decision" && !draft[key].trim() && (
                        <button
                          className="ws-outline-small"
                          onClick={() => {
                            setDecisionDraft(draft.decision);
                            setEditingDecision(true);
                          }}
                        >
                          작성하기
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
          </>
        )}
      </div>
      <div className="ps-actions" inert={step === 4}>
        {step === 1 ? (
          <Button disabled={!draft.kind} onClick={() => setStep(2)}>
            다음
          </Button>
        ) : step === 2 ? (
          <>
            <Button variant="outline" onClick={cycleDepth}>
              기록 깊이 변경
            </Button>
            <Button disabled={!ready} onClick={openPreview}>
              미리보기
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              onClick={() => {
                setEditingDecision(false);
                setStep(2);
              }}
            >
              수정하기
            </Button>
            <Button disabled={editingDecision || busy} onClick={save}>
              {busy ? "저장 중…" : "저장하기"}
            </Button>
          </>
        )}
      </div>
      <div className="ps-nav-wrap" inert={step === 4}>
        <BottomNav active="works" navigate={navigate} />
      </div>
      {step === 4 && (
        <div className="ps-success-overlay">
          <section
            className="ps-success"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ps-success-title"
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                const buttons = e.currentTarget.querySelectorAll("button");
                if (
                  (e.shiftKey && document.activeElement === buttons[0]) ||
                  (!e.shiftKey && document.activeElement === buttons[1])
                ) {
                  e.preventDefault();
                  buttons[e.shiftKey ? 1 : 0].focus();
                }
              }
            }}
          >
            <h2 id="ps-success-title">체크포인트를 저장했습니다!</h2>
            <div className="ps-actions">
              <Button ref={successButton} variant="outline" onClick={onClose}>
                작업 상세로
              </Button>
              <Button onClick={() => navigate("home")}>홈으로</Button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
