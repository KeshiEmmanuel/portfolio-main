import { useCallback, useMemo, useRef, type ReactNode } from "react";
import {
  STICK_MAN_SCENE_ORDER,
  StickManPlaybackContext,
  type StickManPlaybackCoordinator,
  type StickManSceneCallbacks,
  type StickManSceneId,
} from "./stickManPlayback";

type SceneRecord = {
  callbacks: StickManSceneCallbacks;
  visible: boolean;
  started: boolean;
  completed: boolean;
};

export const StickManPlaybackProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const scenesRef = useRef(new Map<StickManSceneId, SceneRecord>());
  const activeRef = useRef<StickManSceneId | null>(null);

  const promote = useCallback(() => {
    if (activeRef.current) return;

    const scenes = scenesRef.current;
    for (const id of STICK_MAN_SCENE_ORDER) {
      const record = scenes.get(id);
      if (!record || !record.visible) continue;
      if (record.started && record.completed) continue;

      activeRef.current = id;
      if (record.started) {
        record.callbacks.resume();
      } else {
        record.started = true;
        record.callbacks.begin();
      }
      return;
    }
  }, []);

  const register = useCallback(
    (id: StickManSceneId, callbacks: StickManSceneCallbacks) => {
      const existing = scenesRef.current.get(id);
      if (existing) {
        existing.callbacks = callbacks;
      } else {
        scenesRef.current.set(id, {
          callbacks,
          visible: false,
          started: false,
          completed: false,
        });
      }

      return () => {
        scenesRef.current.delete(id);
        if (activeRef.current === id) {
          activeRef.current = null;
          promote();
        }
      };
    },
    [promote],
  );

  const setVisible = useCallback(
    (id: StickManSceneId, visible: boolean) => {
      const scenes = scenesRef.current;
      const record = scenes.get(id);
      if (!record) return;
      record.visible = visible;

      if (!visible) {
        if (activeRef.current === id) {
          record.callbacks.pause();
          activeRef.current = null;
          promote();
        }
        return;
      }

      if (activeRef.current === id) return;

      if (record.started && record.completed) return;

      const active = activeRef.current;
      if (active) {
        if (
          STICK_MAN_SCENE_ORDER.indexOf(id) <
          STICK_MAN_SCENE_ORDER.indexOf(active)
        ) {
          scenes.get(active)?.callbacks.pause();
          activeRef.current = id;
          if (record.started) {
            record.callbacks.resume();
          } else {
            record.started = true;
            record.callbacks.begin();
          }
        }
        return;
      }

      promote();
    },
    [promote],
  );

  const complete = useCallback(
    (id: StickManSceneId) => {
      const record = scenesRef.current.get(id);
      if (record) record.completed = true;

      if (activeRef.current === id) {
        activeRef.current = null;
        promote();
      }
    },
    [promote],
  );

  const value = useMemo<StickManPlaybackCoordinator>(
    () => ({ register, setVisible, complete }),
    [register, setVisible, complete],
  );

  return (
    <StickManPlaybackContext.Provider value={value}>
      {children}
    </StickManPlaybackContext.Provider>
  );
};
