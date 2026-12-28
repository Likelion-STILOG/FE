import { useEffect, useRef, useState } from "react";
import { Asset, Button, Field } from "../components/AuthUI";
import { workTypes, workTypeGroups } from "../data/mockWorks";

const icons = {
  logo: "92a5e08ac5c2c5ed",
  plus: "afe54521c21cdf6f",
  smallPlus: "2c3a18a350c1e117",
  bluePlus: "048de3398d783416",
  home: "2df70410164fba59",
  homeActive: "9b6fd651394e142e",
  works: "74076fd86f734950",
  worksActive: "dd91f65b9ff69bc4",
  user: "2d0d576b1683e9d8",
  userActive: "189b14fe99830d18",
  folderHome: "2bf7853d8e52d453",
  folderWorks: "d55e44f5c1c791f2",
  back: "924cb81904ce3441",
  trash: "07232d28c078fc67",
  trashActive: "da374272978e8556",
  remove: "d10452809e7c2ce1",
  prev: "9cb86e2b4e92dfbe",
  next: "d7f47a9c9a054ad3",
};
function Icon({ name, ...props }) {
  return <Asset folder="works" file={icons[name]} {...props} />;
}
function Logo() {
  return <Icon name="logo" alt="STILOG" className="works-logo" />;
}
function NewButton({ onClick, small = false }) {
  return (
    <Button
      className={small ? "new-work-button compact" : "new-work-button"}
      onClick={onClick}
    >
      <Icon name={small ? "smallPlus" : "plus"} />새 작업
    </Button>
  );
}
export function BottomNav({ active, navigate }) {
  return (
    <nav className="works-nav" aria-label="주 메뉴">
      <button
        className={active === "home" ? "active" : ""}
        aria-current={active === "home" ? "page" : undefined}
        onClick={() => navigate("home")}
      >
        <Icon name={active === "home" ? "homeActive" : "home"} />홈
      </button>
      <button
        className={active === "works" ? "active" : ""}
        aria-current={active === "works" ? "page" : undefined}
        onClick={() => navigate("works")}
      >
        <Icon name={active === "works" ? "worksActive" : "works"} />
        My Works
      </button>
      <button
        className={active === "mypage" ? "active" : ""}
        aria-current={active === "mypage" ? "page" : undefined}
        onClick={() => navigate("mypage")}
      >
        <Icon name={active === "mypage" ? "userActive" : "user"} />
        마이페이지
      </button>
    </nav>
  );
}
function EmptyWork({ home = false }) {
  return (
    <div className={"work-empty" + (home ? " home-empty" : "")}>
      <Icon name={home ? "folderHome" : "folderWorks"} />
      <div>
        <h2>아직 등록된 작업이 없어요.</h2>
        <p>
          {home
            ? "첫 작업을 등록하고 체크포인트를 남겨 보세요."
            : "새 작업을 등록해 기록을 시작해 보세요."}
        </p>
      </div>
    </div>
  );
}
function WorkStack({ works, onOpen, onAll }) {
  const cards = [
    ...works.slice(0, 3),
    { id: "all", name: "전체 보기", color: "#e5e7eb" },
  ];
  const [index, setIndex] = useState(0);
  const current = Math.min(index, cards.length - 1);
  const deck = useRef(null),
    touch = useRef(null),
    lastWheel = useRef(0),
    lastSwipe = useRef(0),
    wheelTotal = useRef(0);
  const go = (direction) =>
    setIndex((prev) =>
      Math.max(0, Math.min(cards.length - 1, prev + direction)),
    );
  useEffect(() => {
    const el = deck.current;
    const wheel = (event) => {
      if (event.ctrlKey || !event.deltaY) return;
      const dir = Math.sign(event.deltaY);
      if (
        (dir > 0 && current === cards.length - 1) ||
        (dir < 0 && current === 0)
      )
        return;
      event.preventDefault();
      if (Date.now() - lastWheel.current < 450) return;
      wheelTotal.current += event.deltaY * (event.deltaMode === 1 ? 16 : 1);
      if (Math.abs(wheelTotal.current) < 18) return;
      wheelTotal.current = 0;
      lastWheel.current = Date.now();
      setIndex((prev) => Math.max(0, Math.min(cards.length - 1, prev + dir)));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [current, cards.length]);
  return (
    <div
      className="work-stack"
      ref={deck}
      tabIndex={0}
      aria-label="최근 작업 카드. 위아래 방향키 또는 스크롤로 이동"
      onKeyDown={(e) => {
        if (["ArrowDown", "ArrowUp"].includes(e.key)) {
          e.preventDefault();
          go(e.key === "ArrowDown" ? 1 : -1);
        }
      }}
      onTouchStart={(e) => {
        touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const dy = e.changedTouches[0].clientY - touch.current.y,
          dx = e.changedTouches[0].clientX - touch.current.x;
        touch.current = null;
        if (Math.abs(dy) > 35 && Math.abs(dy) > Math.abs(dx)) {
          lastSwipe.current = Date.now();
          const dir = dy < 0 ? 1 : -1;
          if (
            (dir > 0 && current === cards.length - 1) ||
            (dir < 0 && current === 0)
          ) {
            deck.current
              .closest(".tab-scroll")
              ?.scrollBy({ top: -dy, behavior: "smooth" });
          } else go(dir);
        }
      }}
      style={{ "--stack-steps": Math.min(3, cards.length - 1) }}
    >
      {cards.map((work, i) => {
        const depth = i - current,
          visible = depth >= 0 && depth <= 3,
          front = depth === 0;
        return (
          <button
            key={work.id}
            type="button"
            className={
              "stack-card" +
              (front ? " front" : "") +
              (depth < 0 ? " passed" : "") +
              (!visible && depth > 0 ? " behind" : "")
            }
            style={{
              "--depth": Math.max(0, Math.min(depth, 3)),
              "--card-color": work.color,
              zIndex: depth < 0 ? 20 - i : 10 - depth,
            }}
            aria-label={work.id === "all" ? "전체 작업 보기" : work.name}
            aria-hidden={!visible}
            tabIndex={front ? 0 : -1}
            onClick={() => {
              if (Date.now() - lastSwipe.current < 350) return;
              if (!front) {
                setIndex(i);
                return;
              }
              if (work.id === "all") onAll();
              else onOpen(work.id);
            }}
          >
            <div className="stack-peek">
              {work.name}
              {work.id === "all" && <span>→</span>}
            </div>
            <div className="stack-body">
              <div className="stack-title">
                <h3>{work.name}</h3>
                {work.type && <span className="work-badge">{work.type}</span>}
              </div>
              {work.id === "all" ? (
                <p className="stack-all-copy">전체 작업 보기 →</p>
              ) : (
                <div className="stack-notes">
                  <p>
                    <strong>마지막 체크포인트</strong>
                    {work.recentCheckpoint || work.checkpoint || "아직 없음"}
                  </p>
                  <p>
                    <strong>다음 행동</strong>
                    {work.next ||
                      (work.checkpoint
                        ? "기록 없음"
                        : "첫 체크포인트를 남겨 보세요")}
                  </p>
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
export function HomePage({ works, profile, navigate, onOpen }) {
  return (
    <main className="works-screen tab-screen home-screen">
      <div className="tab-scroll">
        <Logo />
        <header className="home-greeting">
          <h1>
            {profile.nickname.trim()}님,
            <br />
            오늘도 이어가 볼까요?
          </h1>
          <p>멈춘 자리에서 다시 시작해요</p>
        </header>
        <section className="recent-section">
          <h2>Recent Works</h2>
          {works.length ? (
            <WorkStack
              works={works}
              onOpen={onOpen}
              onAll={() => navigate("works")}
            />
          ) : (
            <EmptyWork home />
          )}
        </section>
        <NewButton onClick={() => navigate("new-task")} />
      </div>
      <BottomNav active="home" navigate={navigate} />
    </main>
  );
}
export function WorksList({ works, navigate, onOpen }) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(works.length / 5)),
    current = Math.min(page, pages);
  return (
    <main className="works-screen tab-screen list-screen">
      <Logo />
      <header className="works-heading">
        <h1>My Works</h1>
        {works.length > 0 && (
          <NewButton small onClick={() => navigate("new-task")} />
        )}
      </header>
      {works.length > 0 ? (
        <>
          <div className="works-list">
            {works.slice((current - 1) * 5, current * 5).map((work) => (
              <button
                key={work.id}
                className="work-list-card"
                onClick={() => onOpen(work.id)}
              >
                <div className="work-list-title">
                  <h2>{work.name}</h2>
                  <span className="work-badge">{work.type}</span>
                </div>
                <p className="work-goal">{work.goal}</p>
                <p>마지막 체크포인트 | {work.checkpoint || "아직 없음"}</p>
              </button>
            ))}
          </div>
          <div className="works-pagination" aria-label="작업 페이지">
            <button
              aria-label="이전 페이지"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              <Icon name="prev" />
            </button>
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                className={current === i + 1 ? "active" : ""}
                aria-current={current === i + 1 ? "page" : undefined}
                onClick={() => setPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button
              aria-label="다음 페이지"
              disabled={current === pages}
              onClick={() => setPage(current + 1)}
            >
              <Icon name="next" />
            </button>
          </div>
        </>
      ) : (
        <div className="works-empty-area">
          <EmptyWork />
          <NewButton onClick={() => navigate("new-task")} />
        </div>
      )}
      <BottomNav active="works" navigate={navigate} />
    </main>
  );
}
function WorkModal({ title, description, children, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    el.focus();
    return () => {
      if (el.open) el.close();
    };
  }, []);
  return (
    <dialog
      tabIndex={-1}
      ref={dialog}
      className="work-modal"
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
      aria-labelledby="work-modal-title"
    >
      <h2 id="work-modal-title">{title}</h2>
      <p>{description}</p>
      <div className="work-modal-actions">{children}</div>
    </dialog>
  );
}
export function NewWork({
  navigate,
  customTypes,
  setCustomTypes,
  onCreate,
  onOpen,
  onBack,
  profile,
}) {
  const [name, setName] = useState(""),
    [type, setType] = useState(""),
    [goal, setGoal] = useState("");
  const [links, setLinks] = useState([{ name: "", url: "" }]),
    [extra, setExtra] = useState(""),
    [expanded, setExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false),
    [draftTypes, setDraftTypes] = useState(customTypes),
    [modal, setModal] = useState(null),
    [created, setCreated] = useState(null);
  const [error, setError] = useState("");
  const form = useRef(null),
    saving = useRef(false);
  const dirty =
    name.trim() ||
    type ||
    goal.trim() ||
    links.some((link) => link.name || link.url) ||
    extra.trim();
  const valid = Boolean(name.trim() && type && goal.trim());
  function leave(route) {
    if (route === "back") onBack();
    else navigate(route);
  }
  function requestNav(route) {
    if (deleting && draftTypes.join("\0") !== customTypes.join("\0")) {
      setModal({ kind: "types", route });
      return;
    }
    if (dirty && !created) {
      setModal({ kind: "leave", route });
      return;
    }
    leave(route);
  }
  function saveTypes() {
    setCustomTypes(draftTypes);
    if (type && !draftTypes.includes(type) && customTypes.includes(type))
      setType("");
    setDeleting(false);
  }
  function addType() {
    const value = extra.trim();
    if (!value || [...workTypes, ...customTypes].includes(value)) return;
    setCustomTypes([...customTypes, value]);
    setExtra("");
  }
  function updateLink(i, key, value) {
    setLinks((old) =>
      old.map((link, j) => (j === i ? { ...link, [key]: value } : link)),
    );
  }
  async function submit(e) {
    e.preventDefault();
    if (!valid || created || saving.current) return;
    const filled = links.filter((link) => link.name.trim() || link.url.trim());
    if (
      filled.some(
        (link) =>
          !link.name.trim() || !/^https?:\/\/[^\s]+$/i.test(link.url.trim()),
      )
    ) {
      setError("외부 작업 공간의 이름과 http(s) 링크를 확인해 주세요.");
      return;
    }
    setError("");
    saving.current = true;
    try {
      const id = await onCreate({
        name: name.trim(),
        type,
        goal: goal.trim(),
        links: filled.map((l) => ({ name: l.name.trim(), url: l.url.trim() })),
      });
      setCreated(id);
      setModal({ kind: "success" });
    } catch (err) {
      setError(err.message);
    } finally {
      saving.current = false;
    }
  }

  const ownGroup =
    workTypeGroups.find((group) => group.job === profile.job) ||
    workTypeGroups.find((group) => group.job === "개발자");
  const otherGroups = workTypeGroups.filter((group) => group !== ownGroup);
  const renderType = (option) => (
    <button
      key={option}
      type="button"
      className={"type-chip" + (type === option ? " selected" : "")}
      aria-pressed={type === option}
      onClick={() => setType(option)}
    >
      {option}
    </button>
  );
  return (
    <main className="works-screen new-work-screen">
      <header className="new-work-header">
        <button
          type="button"
          aria-label="뒤로 가기"
          onClick={() => requestNav("back")}
        >
          <Icon name="back" />
        </button>
        <h1>New Work</h1>
      </header>
      <form ref={form} className="new-work-form" onSubmit={submit}>
        <h2>새로운 작업 생성</h2>
        <Field
          id="work-name"
          label="작업명"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="작업명을 입력해 주세요"
          required
        />
        <section className="work-type-section">
          <h3>작업 유형</h3>
          <div className="type-group standard-type-group">
            <p>{ownGroup.label}</p>
            <div
              className="type-chips"
              role="group"
              aria-label={ownGroup.label}
            >
              {ownGroup.types.map(renderType)}
              <button
                type="button"
                className="type-text-button"
                aria-expanded={expanded}
                aria-controls="other-work-types"
                onClick={() => setExpanded((value) => !value)}
              >
                {expanded ? "내 유형만 보기" : "작업 더보기"}
              </button>
            </div>
          </div>
          <div
            id="other-work-types"
            className="other-type-groups"
            hidden={!expanded}
          >
            {otherGroups.map((group) => (
              <div className="type-group standard-type-group" key={group.job}>
                <p>{group.label}</p>
                <div
                  className="type-chips"
                  role="group"
                  aria-label={group.label}
                >
                  {group.types.map(renderType)}
                </div>
              </div>
            ))}
          </div>
          <div className="type-group">
            <div className="custom-type-heading">
              <p>커스텀 유형</p>
              <div>
                <button
                  type="button"
                  className={deleting ? "type-text-button" : undefined}
                  aria-label={deleting ? undefined : "커스텀 유형 삭제"}
                  onClick={() => {
                    if (deleting) saveTypes();
                    else {
                      setDraftTypes(customTypes);
                      setDeleting(true);
                    }
                  }}
                >
                  {deleting ? "완료" : <Icon name="trash" />}
                </button>
                {deleting && (
                  <button
                    type="button"
                    className="type-text-button"
                    onClick={() => {
                      if (draftTypes.join("\0") !== customTypes.join("\0"))
                        setModal({ kind: "cancelTypes" });
                      else setDeleting(false);
                    }}
                  >
                    취소
                  </button>
                )}
              </div>
            </div>
            <div
              className="type-chips"
              role="group"
              aria-label="커스텀 작업 유형"
            >
              {(deleting ? draftTypes : customTypes).map((option) => (
                <button
                  key={option}
                  type="button"
                  className={
                    "type-chip" +
                    (!deleting && type === option ? " selected" : "")
                  }
                  aria-pressed={!deleting && type === option}
                  aria-label={deleting ? option + " 삭제" : option}
                  onClick={() =>
                    deleting
                      ? setDraftTypes((old) => old.filter((x) => x !== option))
                      : setType(option)
                  }
                >
                  {deleting && <Icon name="remove" />}
                  {option}
                </button>
              ))}
            </div>
            {!deleting && (
              <div className="custom-add-row">
                <input
                  aria-label="추가할 유형 이름"
                  value={extra}
                  onChange={(e) => setExtra(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addType();
                    }
                  }}
                  placeholder="추가할 유형 이름을 입력하세요"
                />
                <button type="button" onClick={addType}>
                  추가
                </button>
              </div>
            )}
          </div>
        </section>
        <Field
          id="work-goal"
          label="작업 목표"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="작업 목표를 입력해 주세요"
          required
        />
        <section className="external-links">
          <h3>외부 작업 공간 (선택)</h3>
          {links.map((link, i) => (
            <div className="external-row" key={i}>
              <input
                aria-label={"외부 작업 공간 이름 " + (i + 1)}
                placeholder="Notion, Figma..."
                value={link.name}
                onChange={(e) => updateLink(i, "name", e.target.value)}
              />
              <input
                aria-label={"외부 작업 공간 링크 " + (i + 1)}
                placeholder="https://..."
                inputMode="url"
                value={link.url}
                onChange={(e) => updateLink(i, "url", e.target.value)}
              />
              {i > 0 && (
                <button
                  type="button"
                  aria-label={"링크 " + (i + 1) + " 삭제"}
                  onClick={() =>
                    setLinks((old) => old.filter((_, j) => j !== i))
                  }
                >
                  <Icon name="remove" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            className="add-link"
            onClick={() => setLinks((old) => [...old, { name: "", url: "" }])}
          >
            <Icon name="bluePlus" />
            링크 추가
          </button>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </section>
        <Button
          type="submit"
          disabled={!valid || deleting}
          className="register-work"
        >
          작업 등록
        </Button>
      </form>
      <BottomNav active="works" navigate={requestNav} />
      {modal?.kind === "cancelTypes" && (
        <WorkModal
          title="삭제를 취소하시겠습니까?"
          description="저장하지 않으면 수정한 내용이 사라집니다."
          onClose={() => setModal(null)}
        >
          <button type="button" onClick={() => setModal(null)}>
            돌아가기
          </button>
          <Button
            onClick={() => {
              setDeleting(false);
              setModal(null);
            }}
          >
            확인
          </Button>
        </WorkModal>
      )}
      {modal?.kind === "types" && (
        <WorkModal
          title="저장하시겠습니까?"
          description="저장하지 않으면 수정한 내용이 사라집니다."
          onClose={() => setModal(null)}
        >
          <button
            type="button"
            onClick={() => {
              setDeleting(false);
              setModal(null);
              if (modal.route) leave(modal.route);
            }}
          >
            아니오
          </button>
          <Button
            onClick={() => {
              saveTypes();
              setModal(null);
              if (modal.route) leave(modal.route);
            }}
          >
            예
          </Button>
        </WorkModal>
      )}
      {modal?.kind === "leave" && (
        <WorkModal
          title="저장하시겠습니까?"
          description="저장하지 않으면 수정한 내용이 사라집니다."
          onClose={() => setModal(null)}
        >
          <button
            type="button"
            onClick={() => {
              leave(modal.route);
            }}
          >
            아니오
          </button>
          <Button
            onClick={() => {
              setModal(null);
              if (valid) form.current.requestSubmit();
              else setError("작업명, 작업 유형, 작업 목표를 입력해 주세요.");
            }}
          >
            예
          </Button>
        </WorkModal>
      )}
      {modal?.kind === "success" && (
        <WorkModal
          title="작업이 추가되었습니다!"
          description="첫 체크포인트를 남겨 보세요."
        >
          <Button onClick={() => onOpen(created)}>워크스페이스 가기</Button>
        </WorkModal>
      )}
    </main>
  );
}
