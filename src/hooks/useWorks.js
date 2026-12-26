import { useCallback, useEffect, useRef, useState } from "react";
import { tokenStore, workApi, workTypeApi } from "../services/api";

const workPages = ["home", "works", "new-task", "workspace"];
const colors = ["#fac5c3", "#b9f8cf", "#bedbff"];

function formatDate(value) {
    if (!value) return "";
    return new Date(value).toLocaleString("ko-KR", {
        month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    });
}

// 서버 응답을 화면에서 쓰던 모양으로 변환
function toWork(work) {
    return {
        ...work,
        checkpoint: formatDate(work.lastCheckpointAt),
        next: work.next || "",
        color: colors[work.id % colors.length],
        links: [],
    };
}

export function useWorks(page) {
    const [works, setWorks] = useState([]);
    const [types, setTypes] = useState([]);
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState("");
    const pending = useRef(null);

    useEffect(() => {
        if (!tokenStore.get() || !workPages.includes(page)) return;
        let ignore = false;
        Promise.all([workApi.list(1, 50), workTypeApi.mine()])
            .then(([list, mine]) => {
                if (ignore) return;
                setWorks(list.items.map(toWork));
                setTypes(mine);
                setError("");
            })
            .catch((e) => { if (!ignore) setError(e.message); })
            .finally(() => { if (!ignore) setLoaded(true); });
        return () => { ignore = true; };
    }, [page]);

    async function createWork(data) {
        // 같은 내용을 재시도할 때는 같은 키를 써서 중복 생성 방지
        const body = JSON.stringify(data);
        if (pending.current?.body !== body)
            pending.current = { body, key: crypto.randomUUID() };
        const work = await workApi.create(data, pending.current.key);
        pending.current = null;
        setWorks((prev) => [toWork(work), ...prev.filter((w) => w.id !== work.id)]);
        return work.id;
    }

    // 화면은 이름 배열을 넘기고, 여기서 추가·삭제된 것만 서버에 반영
    async function saveCustomTypes(names) {
        const removed = types.filter((t) => !names.includes(t.name)).map((t) => t.id);
        const added = names.filter((name) => !types.some((t) => t.name === name));
        try {
            if (removed.length) await workTypeApi.removeMany(removed);
            for (const name of added) await workTypeApi.create(name);
            setTypes(await workTypeApi.mine());
        } catch (e) {
            alert(e.message);
        }
    }

    const reset = useCallback(() => {
        setWorks([]);
        setTypes([]);
        setLoaded(false);
        setError("");
    }, []);

    const customTypes = types.map((t) => t.name);
    return { works, setWorks, loaded, error, customTypes, saveCustomTypes, createWork, reset };
}