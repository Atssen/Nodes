'use client'

import React, {useCallback, useEffect, useRef, useState} from "react";
import {
    Background,
    Controls,
    MiniMap,
    ReactFlow,
    addEdge,
    useNodesState,
    useEdgesState,
    ReactFlowInstance,
    Node, Edge,
} from "@xyflow/react";

import {nodeTypes} from "@/reactFlowConfigs/nodes";
import {edgeTypes} from "@/reactFlowConfigs/edges";
import {Menu, MenuItem, Popover} from "react-aria-components";
import {WriteFile} from "@/serverActions/WriteFile";
import {GetNodeAndEdges} from "@/serverActions/GetNodeAndEdges";

const nodesConfigLocation = "src/reactFlowConfigs/nodes.json";
const edgesConfigLocation = "src/reactFlowConfigs/edges.json";

export default function Home() {

    const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

    const [isLoaded, setLoaded] = useState(false);

    useEffect(() => {
        async function loadGraph() {
            const { initialNodes, initialEdges }: { initialNodes: Node[]; initialEdges: Edge[] }
                = await GetNodeAndEdges(nodesConfigLocation, edgesConfigLocation);
            setNodes(initialNodes);
            setEdges(initialEdges);

            setLoaded(true);
        }

        loadGraph();
    }, []);

    const onConnect = useCallback(
       (connection: any) => setEdges((edges) => addEdge(connection, edges)),
       [setEdges]
    );
    const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null);

    const [isOpen, setIsOpen] = useState(false);
    const [coords, setCoords] = useState({ x: 0, y: 0 });
    const anchorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isLoaded) return;
        WriteFile(nodesConfigLocation, nodes);
    }, [nodes]);

    useEffect(() => {
        if (!isLoaded) return;
        WriteFile(edgesConfigLocation, edges)
    }, [edges]);


    useEffect(() => {
        const handleContextMenu = (e: MouseEvent) => {
          e.preventDefault();
          setCoords({ x: e.clientX, y: e.clientY });
          setIsOpen(true);
        };

        window.addEventListener('contextmenu', handleContextMenu); //adds handleContextMenu function to contextmenu action
        return () => window.removeEventListener('contextmenu', handleContextMenu); //removes handleContextMenu function from contextmenu action
    }, []);

  const handleAction = (key: React.Key) => {
      if (!rfInstance) return;

      const position = rfInstance.screenToFlowPosition({
          x: coords.x,
          y: coords.y,
      });

    if (key === 'box') {
        setNodes((prevNodes) => [
            ...prevNodes,
            {
                id: crypto.randomUUID(),
                type: "box",
                position,
                data: { label: "Add a Title" }
            }
        ]);
    } else if (key === 'note') {
        setNodes((prevNodes) => [
            ...prevNodes,
            {
                id: crypto.randomUUID(),
                type: "note",
                position,
                data: { label: "Add a Title" }
            }
        ]);
    }
    setIsOpen(false);
  };

    return (
    <div className={"h-[100vh]"}>

      <div
          ref={anchorRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: coords.y,
            left: coords.x,
            width: 0,
            height: 0,
            pointerEvents: 'none',
          }}
      />

      <Popover
          triggerRef={anchorRef}
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          placement="bottom start"
          shouldFlip
          className="z-50 min-w-[160px] rounded-md border border-gray-200 bg-white p-1 shadow-lg outline-none"
      >
        <Menu
            aria-label="Page context menu"
            onAction={handleAction}
            className="outline-none"
        >
          <MenuItem
              id="box"
              className="cursor-pointer rounded px-3 py-1.5 text-sm text-gray-800 outline-none focus:bg-blue-600 focus:text-white"
          >
            Add a Box
          </MenuItem>
          <MenuItem
              id="note"
              className="cursor-pointer rounded px-3 py-1.5 text-sm text-gray-800 outline-none focus:bg-blue-600 focus:text-white"
          >
            Add a Note
          </MenuItem>
        </Menu>
      </Popover>

    {
        isLoaded ?
            (
                <ReactFlow
                    nodes={nodes}
                    nodeTypes={nodeTypes}
                    onNodesChange={onNodesChange}
                    edges={edges}
                    edgeTypes={edgeTypes}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    onInit={setRfInstance}
                    fitView
                    deleteKeyCode={['Backspace', 'Delete']}
                >
                    <Background />
                    {/* <MiniMap /> */}
                    <Controls />
                </ReactFlow>
            )
            :
            ""
    }


    </div>
  );
}
