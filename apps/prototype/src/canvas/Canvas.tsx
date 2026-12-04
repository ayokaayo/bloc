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

type DnaNodeData = { node: GraphNode; sources: Side[]; targets: Side[]; compact?: boolean }
type DnaFlowNode = Node<DnaNodeData, "dna">
type PhaseFlowNode = Node<{ title: string; prototype: GraphNode }, "phase">
type LabelledEdgeData = { labelTone: "neutral" | "danger"; route: GraphEdge["route"] }
type DnaFlowEdge = Edge<LabelledEdgeData, "labelled">

const POSITION: Record<Side, Position> = { top: Position.Top, right: Position.Right, bottom: Position.Bottom, left: Position.Left }

function DnaNode({ data, selected }: NodeProps<DnaFlowNode>) {
  const { node } = data
  return (
    <>
      {data.targets.map((side) => (
        <Handle key={`t-${side}`} id={`t-${side}`} type="target" position={POSITION[side]} className={canvasClass.handle} />
      ))}
      {data.compact ? (
        <div style={{ width: "var(--dna-size-dialog-sm)", height: "calc(var(--dna-space-3xl) * 1.5)", display: "grid" }}>
          <Surface border padding="sm" background={node.kind === "state" ? "sunken" : "surface"}>
            <Stack gap="xs">
              <Text style="label.sm" color="muted">{node.eyebrow ?? (node.kind === "decision" ? "Decision" : node.kind === "state" ? "State" : "Step")}</Text>
              <Text style="heading.md" level={3}>{node.title}</Text>
            </Stack>
          </Surface>
        </div>
      ) : <CanvasNode
        kind={node.kind}
        title={node.title}
        links={linksOf(node)}
        size="md"
        height="uniform"
        isSelected={selected}
        {...(node.eyebrow ? { eyebrow: node.eyebrow } : {})}
        {...(node.description ? { description: node.description } : {})}
        {...(node.status ? { status: node.status } : {})}
      />}
      {data.sources.map((side) => (
        <Handle key={`s-${side}`} id={`s-${side}`} type="source" position={POSITION[side]} className={canvasClass.handle} />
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
    ...(props.data?.route === "merge" ? { centerX: props.sourceX + (props.targetX - props.sourceX) * 0.75 } : {}),
  })
  if (props.data?.route === "outside") {
    // Return above the cards, outside the review column; never cut through a step.
    const laneX = props.sourceX + 96
    y = props.targetY - 48
    x = (laneX + props.targetX) / 2
    path = `M ${props.sourceX} ${props.sourceY} H ${laneX} V ${y} H ${props.targetX} V ${props.targetY}`
  }
  if (props.data?.route === "feedback-right" || props.data?.route === "feedback-left") {
    x = props.data.route === "feedback-right" ? Math.max(props.sourceX, props.targetX) + 576 : Math.min(props.sourceX, props.targetX) - 128
    y = (props.sourceY + props.targetY) / 2
    path = props.data.route === "feedback-right"
      ? `M ${props.sourceX} ${props.sourceY} H ${x} V ${props.targetY - 112} H ${props.targetX + 64} V ${props.targetY} H ${props.targetX}`
      : `M ${props.sourceX} ${props.sourceY} H ${x} V ${props.targetY} H ${props.targetX}`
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

function buildGraph(inputNodes = graphNodes, inputEdges = graphEdges, headings = phases, compact = false): { nodes: (DnaFlowNode | PhaseFlowNode)[]; edges: DnaFlowEdge[] } {
  const sides = new Map<string, { sources: Set<Side>; targets: Set<Side> }>()
  const sidesOf = (id: string) => {
    let s = sides.get(id)
    if (!s) sides.set(id, (s = { sources: new Set(), targets: new Set() }))
    return s
  }
  const edges: DnaFlowEdge[] = inputEdges.map((e) => {
    const from = e.from ?? "right"
    const to = e.to ?? "left"
    sidesOf(e.source).sources.add(from)
    sidesOf(e.target).targets.add(to)
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: `s-${from}`,
      targetHandle: `t-${to}`,
      type: "labelled",
      className: EDGE_CLASS[e.style ?? "default"],
      markerEnd: { type: MarkerType.ArrowClosed, color: "currentColor" },
      data: { labelTone: e.labelTone ?? "neutral", route: e.route },
      ...(e.label ? { label: e.label } : {}),
    }
  })
  const nodes: (DnaFlowNode | PhaseFlowNode)[] = inputNodes.filter((node) => node.group === "flow").map((node) => ({
    id: node.id,
    type: "dna",
    className: "nopan",
    style: fixedNodeStyle,
    position: node.position,
    data: { node, compact, sources: [...(sides.get(node.id)?.sources ?? [])], targets: [...(sides.get(node.id)?.targets ?? [])] },
  }))
  for (const phase of headings) {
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
const nodeTypes = { dna: DnaNode, phase: PhaseNode, bounds: () => null }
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
            <Link label="Compare flows" href="/compare" style="label.sm" />
            <Link label="All items" href="/index" style="label.sm" />
            <Link label="Reference library" href="/index#doc" style="label.sm" />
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

/** The comparison reuses the home canvas renderer, with compact cards and a fixed layout. */
export function FlowDiagram({ nodes, edges }: { nodes: GraphNode[]; edges: GraphEdge[] }) {
  const diagram = buildGraph(nodes, edges, [], true)
  return (
    <div className={canvasClass.pane} style={{ height: "calc(var(--dna-space-3xl) * 16)", border: "1px solid var(--dna-color-border-default)" }}>
      <ReactFlow
        nodes={[...diagram.nodes,
          { id: "bounds-start", type: "bounds", position: { x: -224, y: 0 }, data: {}, style: { width: 1, height: 1 } },
          { id: "bounds-end", type: "bounds", position: { x: 1040, y: 1376 }, data: {}, style: { width: 1, height: 1 } },
        ]} edges={diagram.edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
        nodesDraggable={false} nodesConnectable={false} nodesFocusable={false}
        edgesFocusable={false} edgesReconnectable={false} elementsSelectable={false}
        panOnScroll={false} zoomOnScroll={false} preventScrolling={false}
        minZoom={0.2} maxZoom={1.5} fitView fitViewOptions={{ padding: 0.08 }}
      >
        <Controls showInteractive={false} fitViewOptions={{ padding: 0.08 }} />
      </ReactFlow>
    </div>
  )
}
