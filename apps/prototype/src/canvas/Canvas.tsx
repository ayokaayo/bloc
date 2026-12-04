import { CanvasEdgeLabel, CanvasNode, canvasClass, Link, Stack, Surface, Text } from "@dna/web"
import {
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  getSmoothStepPath,
  Handle,
  MarkerType,
  Panel,
  Position,
  ReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react"
import { edges as graphEdges, linksOf, nodes as graphNodes, REPO_URL, type GraphNode, type Side } from "./graph.ts"

type DnaNodeData = { node: GraphNode; sources: Side[]; targets: Side[] }
type DnaFlowNode = Node<DnaNodeData, "dna">
type LabelledEdgeData = { labelTone: "neutral" | "danger" }
type DnaFlowEdge = Edge<LabelledEdgeData, "labelled">

const POSITION: Record<Side, Position> = { top: Position.Top, right: Position.Right, bottom: Position.Bottom, left: Position.Left }

function DnaNode({ data, selected }: NodeProps<DnaFlowNode>) {
  const { node } = data
  return (
    <>
      {data.targets.map((side) => (
        <Handle key={`t-${side}`} id={`t-${side}`} type="target" position={POSITION[side]} className={canvasClass.handle} />
      ))}
      <CanvasNode
        kind={node.kind}
        title={node.title}
        links={linksOf(node)}
        isSelected={selected}
        {...(node.eyebrow ? { eyebrow: node.eyebrow } : {})}
        {...(node.description ? { description: node.description } : {})}
        {...(node.status ? { status: node.status } : {})}
        {...(node.size ? { size: node.size } : {})}
      />
      {data.sources.map((side) => (
        <Handle key={`s-${side}`} id={`s-${side}`} type="source" position={POSITION[side]} className={canvasClass.handle} />
      ))}
    </>
  )
}

function LabelledEdge(props: EdgeProps<DnaFlowEdge>) {
  const [path, x, y] = getSmoothStepPath(props)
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

function buildGraph(): { nodes: DnaFlowNode[]; edges: DnaFlowEdge[] } {
  const sides = new Map<string, { sources: Set<Side>; targets: Set<Side> }>()
  const sidesOf = (id: string) => {
    let s = sides.get(id)
    if (!s) sides.set(id, (s = { sources: new Set(), targets: new Set() }))
    return s
  }
  const edges: DnaFlowEdge[] = graphEdges.map((e) => {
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
      data: { labelTone: e.labelTone ?? "neutral" },
      ...(e.label ? { label: e.label } : {}),
    }
  })
  const nodes: DnaFlowNode[] = graphNodes.map((node) => ({
    id: node.id,
    type: "dna",
    position: node.position,
    data: { node, sources: [...(sides.get(node.id)?.sources ?? [])], targets: [...(sides.get(node.id)?.targets ?? [])] },
  }))
  return { nodes, edges }
}

const graph = buildGraph()
const nodeTypes = { dna: DnaNode }
const edgeTypes = { labelled: LabelledEdge }

export function Canvas() {
  return (
    <div className={canvasClass.pane} style={{ height: "100dvh" }}>
      <ReactFlow
        defaultNodes={graph.nodes}
        defaultEdges={graph.edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        noDragClassName={canvasClass.noDrag}
        nodesConnectable={false}
        minZoom={0.2}
        fitView
        fitViewOptions={{ padding: 0.1 }}
      >
        <Panel position="top-left">
          <Surface border shadow="raised" padding="md">
            <Stack gap="xs">
              <Text style="heading.md" level={1}>Bloc</Text>
              <Text style="body.sm">Re-planning nurse rosters when incidents hit. Drag to pan, scroll to zoom.</Text>
              <Stack direction="row" gap="md">
                <Link label="List view" href="/index" style="label.sm" />
                <Link label="Repository" href={REPO_URL} external style="label.sm" />
              </Stack>
            </Stack>
          </Surface>
        </Panel>
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}
