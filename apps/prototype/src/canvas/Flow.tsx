import { OVERVIEW } from "../routes.ts"
import { CanvasEdgeLabel, canvasClass, Icon, Link, Stack, Surface, Text } from "@dna/web"
import {
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  getSmoothStepPath,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react"
import { SIZE, variantA, type Actor, type FlowEdge, type FlowNode, type FlowVariant, type Side } from "./flowModel.ts"
import "./flow.css"

type Port = { side: Side; offset: number }
type CardData = { node: FlowNode; sources: Port[]; targets: Port[] }
type CardNode = Node<CardData, "card">
type EdgeData = { tone: "neutral" | "danger"; above: number | undefined }
type FlowEdgeT = Edge<EdgeData, "routed">

const POSITION: Record<Side, Position> = { top: Position.Top, right: Position.Right, bottom: Position.Bottom, left: Position.Left }
const portId = (kind: "s" | "t", p: Port) => `${kind}-${p.side}-${p.offset}`
const along = (p: Port) => (p.side === "left" || p.side === "right" ? { top: `${p.offset}%` } : { left: `${p.offset}%` })

const KIND_LABEL = { step: "Step", decision: "Decision", state: "Gap state", event: "Event", end: "End", note: "Baseline" } as const
/** Who acts or decides at a step or decision: one icon each, named in the legend and for screen readers. */
const ACTOR_ICON = { Manager: "user", "Nurse app": "mobile", Bloc: "sparkle" } as const satisfies Record<Actor, string>

function Card({ data }: NodeProps<CardNode>) {
  const { node } = data
  return (
    <>
      {data.targets.map((p) => <Handle key={portId("t", p)} id={portId("t", p)} type="target" position={POSITION[p.side]} className={canvasClass.handle} style={{ opacity: 0, ...along(p) }} />)}
      <div className="fl-node" data-kind={node.kind}>
        <span className="fl-kind">
          {node.kind === "decision" && <span className="fl-diamond" aria-hidden />}
          {KIND_LABEL[node.kind as keyof typeof KIND_LABEL]}
          {node.actor && <span className="fl-actor" title={node.actor}><Icon name={ACTOR_ICON[node.actor]} size="md" /><span className="fl-sr">{node.actor}</span></span>}
        </span>
        <strong>{node.title}</strong>
        {node.text && <span className="fl-text">{node.text}</span>}
      </div>
      {data.sources.map((p) => <Handle key={portId("s", p)} id={portId("s", p)} type="source" position={POSITION[p.side]} className={canvasClass.handle} style={{ opacity: 0, ...along(p) }} />)}
    </>
  )
}

function Routed(props: EdgeProps<FlowEdgeT>) {
  let [path, x, y] = getSmoothStepPath({ ...props, borderRadius: 6, offset: 24 })
  const above = props.data?.above
  if (above !== undefined) {
    // Long loops travel above the lanes so they never cut through a card.
    path = `M ${props.sourceX} ${props.sourceY} V ${above} H ${props.targetX} V ${props.targetY}`
    x = (props.sourceX + props.targetX) / 2
    y = above
  }
  return (
    <>
      <BaseEdge path={path} {...(props.markerEnd ? { markerEnd: props.markerEnd } : {})} />
      {props.label && (
        <EdgeLabelRenderer>
          <div className="nodrag nopan" style={{ position: "absolute", transform: `translate(-50%, -50%) translate(${x}px, ${y}px)` }}>
            <CanvasEdgeLabel tone={props.data?.tone ?? "neutral"}>{props.label}</CanvasEdgeLabel>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

const EDGE_CLASS = { main: canvasClass.edgeStrong, loop: canvasClass.edgeAlternative, plain: "" } as const
const fixed = { pointerEvents: "all" } as const

function build(v: FlowVariant): { nodes: CardNode[]; edges: FlowEdgeT[] } {
  const ports = new Map<string, { s: Map<string, Port>; t: Map<string, Port> }>()
  const of = (id: string) => ports.get(id) ?? (ports.set(id, { s: new Map(), t: new Map() }), ports.get(id)!)
  const edges = v.edges.map((e: FlowEdge, i): FlowEdgeT => {
    const s: Port = { side: e.from ?? "right", offset: e.fromOffset ?? 50 }
    const t: Port = { side: e.to ?? "left", offset: e.toOffset ?? 50 }
    of(e.source).s.set(portId("s", s), s)
    of(e.target).t.set(portId("t", t), t)
    return {
      id: `${v.id}-${i}`,
      source: e.source,
      target: e.target,
      sourceHandle: portId("s", s),
      targetHandle: portId("t", t),
      type: "routed",
      className: EDGE_CLASS[e.style ?? "plain"],
      markerEnd: { type: MarkerType.ArrowClosed, color: "currentColor" },
      data: { tone: e.tone ?? "neutral", above: e.above },
      ...(e.label ? { label: e.label } : {}),
    }
  })
  const nodes = v.nodes.map((n): CardNode => {
    const size = SIZE[n.kind]
    return {
      id: n.id,
      type: "card",
      className: "nopan",
      style: fixed,
      position: { x: n.x - size.w / 2, y: n.y - size.h / 2 },
      data: { node: n, sources: [...(ports.get(n.id)?.s.values() ?? [])], targets: [...(ports.get(n.id)?.t.values() ?? [])] },
    }
  })
  return { nodes, edges }
}

const graph = build(variantA)
const nodeTypes = { card: Card }
const edgeTypes = { routed: Routed }
const fitViewOptions = { padding: 0.08 }

export function FlowCanvas() {
  return (
    <div style={{ height: "100dvh", display: "flex", flexDirection: "column" }}>
      <Surface border radius="none" padding="sm">
        <Stack direction="row" align="center" justify="between" gap="md" wrap>
          <Stack direction="row" align="baseline" gap="lg" wrap>
            <Link label="Overview" href={OVERVIEW} iconStart="arrow-left" style="label.md" />
            <Text style="heading.md" level={1}>Workflow</Text>
          </Stack>
          <ul className="fl-legend" aria-label="Legend">
            {(["step", "decision", "state", "event", "end"] as const).map((k) => <li key={k} data-kind={k}><span aria-hidden />{KIND_LABEL[k]}</li>)}
            {(Object.keys(ACTOR_ICON) as Actor[]).map((a) => <li key={a} data-actor={a === "Manager" ? "first" : undefined}><Icon name={ACTOR_ICON[a]} size="sm" color="muted" />{a}</li>)}
          </ul>
        </Stack>
      </Surface>
      <div className={canvasClass.pane} style={{ flex: 1, minHeight: 0 }}>
        <ReactFlow
          defaultNodes={graph.nodes}
          defaultEdges={graph.edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          noDragClassName={canvasClass.noDrag}
          nodesConnectable={false}
          nodesDraggable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          edgesReconnectable={false}
          elementsSelectable={false}
          minZoom={0.2}
          fitView
          fitViewOptions={fitViewOptions}
        >
          <Controls showInteractive={false} fitViewOptions={fitViewOptions} />
        </ReactFlow>
      </div>
    </div>
  )
}
