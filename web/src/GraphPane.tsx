import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Graphviz } from "@hpcc-js/wasm-graphviz";

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 4;

interface GraphPaneProps {
  dot: string | null;
  stale: boolean;
}

interface Drag {
  x: number;
  y: number;
  left: number;
  top: number;
}

interface SafariGestureEvent extends Event {
  scale: number;
  clientX: number;
  clientY: number;
}

function GraphPane({ dot, stale }: GraphPaneProps) {
  const [graphviz, setGraphviz] = useState<Graphviz | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const paneRef = useRef<HTMLElement>(null);
  const graphRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);

  useEffect(() => {
    import("@hpcc-js/wasm-graphviz")
      .then(({ Graphviz }) => Graphviz.load())
      .then(setGraphviz)
      .catch((error) => {
        console.error("Graphviz failed to load:", error);
        setLoadFailed(true);
      });
  }, []);

  const drawing = useMemo(() => {
    if (graphviz === null || dot === null) {
      return null;
    }
    try {
      const svg = graphviz.dot(dot);
      const match = svg.match(/width="([\d.]+)pt"/);
      const width = match ? (parseFloat(match[1]) * 4) / 3 : 0;
      return { svg, width };
    } catch (error) {
      console.error("Graphviz could not draw the graph:", error);
      return null;
    }
  }, [graphviz, dot]);

  function zoomAt(factor: number, clientX: number, clientY: number) {
    const box = graphRef.current;
    if (box === null || drawing === null || drawing.width === 0) {
      return;
    }
    const canvas = box.firstElementChild as HTMLElement;
    const oldScale = canvas.offsetWidth / drawing.width;
    const newScale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, oldScale * factor));

    const rect = box.getBoundingClientRect();
    const pointerX = clientX - rect.left;
    const pointerY = clientY - rect.top;
    const x = (box.scrollLeft + pointerX - canvas.offsetLeft) / oldScale;
    const y = (box.scrollTop + pointerY - canvas.offsetTop) / oldScale;

    flushSync(() => setZoom(newScale));

    box.scrollLeft = x * newScale + canvas.offsetLeft - pointerX;
    box.scrollTop = y * newScale + canvas.offsetTop - pointerY;
  }

  const zoomAtRef = useRef(zoomAt);
  useEffect(() => {
    zoomAtRef.current = zoomAt;
  });

  useEffect(() => {
    const pane = paneRef.current!;
    let lastScale = 1;

    function onWheel(event: WheelEvent) {
      if (!event.ctrlKey) {
        return;
      }
      event.preventDefault();
      const delta = Math.max(-50, Math.min(50, event.deltaY));
      zoomAtRef.current(Math.exp(-delta / 100), event.clientX, event.clientY);
    }

    function onGestureStart(event: Event) {
      event.preventDefault();
      lastScale = 1;
    }

    function onGestureChange(event: Event) {
      event.preventDefault();
      const gesture = event as SafariGestureEvent;
      zoomAtRef.current(gesture.scale / lastScale, gesture.clientX, gesture.clientY);
      lastScale = gesture.scale;
    }

    pane.addEventListener("wheel", onWheel, { passive: false });
    pane.addEventListener("gesturestart", onGestureStart);
    pane.addEventListener("gesturechange", onGestureChange);
    return () => {
      pane.removeEventListener("wheel", onWheel);
      pane.removeEventListener("gesturestart", onGestureStart);
      pane.removeEventListener("gesturechange", onGestureChange);
    };
  }, []);

  function startDrag(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget;
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      left: box.scrollLeft,
      top: box.scrollTop,
    };
    box.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (drag === null) {
      return;
    }
    const box = event.currentTarget;
    box.scrollLeft = drag.left - (event.clientX - drag.x);
    box.scrollTop = drag.top - (event.clientY - drag.y);
  }

  function endDrag() {
    dragRef.current = null;
  }

  let content;
  if (loadFailed) {
    content = <p>Couldn't load Graphviz. The browser console has details.</p>;
  } else if (graphviz === null) {
    content = <p>Loading Graphviz...</p>;
  } else if (drawing === null) {
    content = <p>No graph yet.</p>;
  } else {
    const canvasStyle =
      zoom === null
        ? { width: "100%", maxWidth: drawing.width }
        : { width: drawing.width * zoom };
    content = (
      <div
        ref={graphRef}
        className={stale ? "graph-view stale" : "graph-view"}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className="graph-canvas"
          style={canvasStyle}
          dangerouslySetInnerHTML={{ __html: drawing.svg }}
        />
      </div>
    );
  }

  return (
    <section className="pane graph-pane" ref={paneRef}>
      <h2>Control-flow graph</h2>
      {content}
    </section>
  );
}

export default GraphPane;