import { CanvasEdgeLabel, CanvasNode, canvasClass, Link, Stack, Surface, Text } from "@dna/web"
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
import { edges as graphEdges, linksOf, nodes as graphNodes, phases, REPO_URL, type GraphNode, type GraphEdge, type Side } from "./graph.ts"

type TargetPort = { side: Side; offset: number }
type DnaNodeData = { node: GraphNode; sources: Side[]; targets: TargetPort[] }
type DnaFlowNode = Node<DnaNodeData, "dna">
type PhaseFlowNode = Node<{ title: string; prototype: GraphNode }, "phase">
type LabelledEdgeData = { labelTone: "neutral" | "danger"; route: GraphEdge["route"] }
type DnaFlowEdge = Edge<LabelledEdgeData, "labelled">

const POSITION: Record<Side, Position> = { top: Position.Top, right: Position.Right, bottom: Position.Bottom, left: Position.Left }

function DnaNode({ data, selected }: NodeProps<DnaFlowNode>) {
  const { node } = data
  return (
    <>
      {data.targets.map(({ side, offset }) => (
        <Handle key={`t-${side}-${offset}`} id={`t-${side}-${offset}`} type="target" position={POSITION[side]} className={canvasClass.handle}
          style={{ opacity: 0, ...(side === "left" || side === "right" ? { top: `${offset}%` } : { left: `${offset}%` }) }} />
      ))}
      <CanvasNode
        kind={node.kind}
        title={node.title}
        links={linksOf(node)}
        size="md"
        height="uniform"
        isSelected={selected}
        {...(node.eyebrow ? { eyebrow: node.eyebrow } : {})}
        {...(node.description ? { description: node.description } : {})}
        {...(node.status ? { status: node.status } : {})}
      />
      {data.sources.map((side) => (
        <Handle key={`s-${side}`} id={`s-${side}`} type="source" position={POSITION[side]} className={canvasClass.handle} style={{ opacity: 0 }} />
      ))}
    </>
  )
}

function PhaseNode({ data }: NodeProps<PhaseFlowNode>) {
  return (
    <Stack gap="xs">
      <Text style="heading.md" level={2}>{data.title}</Text>
      {linksOf(data.prototype).map((link) => (
        <Link key={link.href} label={`Prototype: ${data.prototype.title}`} href={link.href} external style="label.sm" />
      ))}
    </Stack>
  )
}

function LabelledEdge(props: EdgeProps<DnaFlowEdge>) {
  let [path, x, y] = getSmoothStepPath({
    ...props,
    borderRadius: 0,
  })
  if (props.data?.route === "ward" || props.data?.route === "merge") {
    // Nested lanes and separate entry ports avoid crossings and shared arrowheads.
    const fraction = props.data.route === "ward" ? 1 / 3 : 2 / 3
    x = props.sourceX + (props.targetX - props.sourceX) * fraction
    y = (props.sourceY + props.targetY) / 2
    path = `M ${props.sourceX} ${props.sourceY} H ${x} V ${props.targetY} H ${props.targetX}`
  }
  if (props.data?.route === "outside") {
    // Return above the cards, outside the review column; never cut through a step.
    // Several loops can share the lane, so each label sits on the lane beside its own source.
    const laneX = props.sourceX + 96
    const laneY = props.targetY - 48
    x = laneX
    y = props.sourceY
    path = `M ${props.sourceX} ${props.sourceY} H ${laneX} V ${laneY} H ${props.targetX} V ${props.targetY}`
  }
  return (
    <>
      <BaseEdge path={path} {...(props.markerEnd ? { markerEnd: props.markerEnd } : {})} {...(props.style ? { style: props.style } : {})} />
      {props.label && (
        <EdgeLabelRenderer>
          <div className="nodrag nopan" style={{ position: "absolute", transform: `translate(-50%, -50%) translate(${x}px, ${y}px)` }}>
            <CanvasEdgeLabel tone={props.data?.labelTone ?? "neutral"}>{props.label}</CanvasEdgeLabel>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

const EDGE_CLASS = { main: canvasClass.edgeStrong, alternative: canvasClass.edgeAlternative, default: "" } as const
// Locked, non-selectable nodes otherwise let pointer events fall through to the pan surface.
const fixedNodeStyle = { pointerEvents: "all" } as const

function buildGraph(): { nodes: (DnaFlowNode | PhaseFlowNode)[]; edges: DnaFlowEdge[] } {
  const sides = new Map<string, { sources: Set<Side>; targets: Map<string, TargetPort> }>()
  const sidesOf = (id: string) => {
    let s = sides.get(id)
    if (!s) sides.set(id, (s = { sources: new Set(), targets: new Map() }))
    return s
  }
  const edges: DnaFlowEdge[] = graphEdges.map((e) => {
    const from = e.from ?? "right"
    const to = e.to ?? "left"
    sidesOf(e.source).sources.add(from)
    const offset = e.toOffset ?? 50
    const targetHandle = `t-${to}-${offset}`
    sidesOf(e.target).targets.set(targetHandle, { side: to, offset })
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: `s-${from}`,
      targetHandle,
      type: "labelled",
      className: EDGE_CLASS[e.style ?? "default"],
      markerEnd: { type: MarkerType.ArrowClosed, color: "currentColor" },
      data: { labelTone: e.labelTone ?? "neutral", route: e.route },
      ...(e.label ? { label: e.label } : {}),
    }
  })
  const nodes: (DnaFlowNode | PhaseFlowNode)[] = graphNodes.filter((node) => node.group === "flow").map((node) => ({
    id: node.id,
    type: "dna",
    className: "nopan",
    style: fixedNodeStyle,
    position: node.position,
    data: { node, sources: [...(sides.get(node.id)?.sources ?? [])], targets: [...(sides.get(node.id)?.targets.values() ?? [])] },
  }))
  for (const phase of phases) {
    const prototype = graphNodes.find((node) => node.id === phase.prototype)
    if (!prototype) throw new Error(`Missing prototype for phase ${phase.id}`)
    nodes.push({
      id: `phase-${phase.id}`,
      type: "phase",
      className: "nopan",
      style: fixedNodeStyle,
      position: phase.position,
      data: { title: phase.title, prototype },
    })
  }
  return { nodes, edges }
}

const graph = buildGraph()
const nodeTypes = { dna: DnaNode, phase: PhaseNode }
const edgeTypes = { labelled: LabelledEdge }
const fitViewOptions = { padding: 0.2 }

export function Canvas() {
  return (
    <div style={{ height: "100dvh", display: "flex", flexDirection: "column" }}>
      <Surface border radius="none" padding="sm">
        <Stack direction="row" align="center" justify="between" gap="md" wrap>
          <Stack direction="row" align="baseline" gap="md" wrap>
            <Text style="heading.md" level={1}>Bloc</Text>
            <Text style="body.sm">Re-planning flow · Fixed layout · Drag the background to pan, scroll to zoom</Text>
          </Stack>
          <Stack direction="row" gap="md" wrap>
            <Link label="Project overview" href="/index" style="label.sm" />
            <Link label="Staff Sheet" href="/nurses" style="label.sm" />
            <Link label="Repository" href={REPO_URL} external style="label.sm" />
          </Stack>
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
