'use client'

import React, {useEffect, useState} from 'react';
import {Handle, Position, useNodeConnections, type NodeProps, useReactFlow} from '@xyflow/react';
import styles from "./CustomNode.module.scss"
import {useRouter} from "next/navigation";
import {UpdateNote} from "@/serverActions/UpdateNote";

enum ConnectionTypes {
    Top,
    Bottom,
    Left,
    Right
}

// Change the updatenode method to be once iseditmode is over instead of updating at every change

export function CustomNode({ id, data, type }: NodeProps) {
    const incomingConnections = useNodeConnections({ handleType: 'target' });
    const outgoingConnections = useNodeConnections({ handleType: 'source' });
    const totalConnections = incomingConnections.length + outgoingConnections.length;
    const [hoveringOverItem, setHoveringOverItem] = useState<ConnectionTypes | null>(null);
    const [isEditMode, setEditMode] = useState<boolean>(false);
    const router = useRouter();


    const storageKey = `note-title-draft-${id}`;

    const [localContent, setLocalContent] = useState<string>();

    useEffect(() => {
        const saved = localStorage.getItem(storageKey);
        if (saved === null && data.label !== undefined) {
            setLocalContent(data.label as string); //WILL FIX
        }
    }, [data.label]);

    const saveContent = async (valueToSave: string) => {
        await UpdateNote(id, valueToSave, true);
        localStorage.removeItem(storageKey);
    };

    useEffect(() => {
        if (localContent === (data.label ?? "")) {
            localStorage.removeItem(storageKey);
            return;
        }

        const timer = setTimeout(() => {
            saveContent(localContent as string);
        }, 500);

        return () => clearTimeout(timer);
    }, [localContent]);

    const handleChange = (evt: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = evt.target.value;
        setLocalContent(newValue);
        localStorage.setItem(storageKey, newValue);
    };


    // const { updateNodeData } = useReactFlow();
    //
    // const handleChange = (evt: React.ChangeEvent<HTMLInputElement>) => {
    //     updateNodeData(id, { label: evt.target.value });
    // };

    return (
        <div>
            {
                type != "source" ?
                    (
                        <Handle type="target" position={Position.Top}
                                onMouseEnter={() => setHoveringOverItem(ConnectionTypes.Top )}
                                onMouseLeave={() => setHoveringOverItem(null)}
                                className={ incomingConnections.length > 0 || hoveringOverItem ==  ConnectionTypes.Top || type == "source"
                                    ? "opacity-100" : "opacity-0"}/>
                    )
                    :
                    ""
            }



            <div className={`${styles.node} ${type == "note" ? styles.note : ""}`}>
                { //LABEL
                    isEditMode ?
                        (
                            <input
                                autoFocus
                                onBlur={() => setEditMode(false)}
                                className={`truncate ${type==="source" ? "font-extrabold" : "font-bold"} field-sizing-content nodrag`}
                                onChange={handleChange}
                                value={localContent as string}
                            />
                        )
                        :
                        (
                            <div
                                ref={(el) => { if (el) el.scrollLeft = 0; }}
                                className={`truncate ${type=="source" ? "font-extrabold" : "font-bold min-h-2"}`}
                                onDoubleClick={() => setEditMode(true)}
                            >
                                {localContent as string}
                            </div>
                        )
                }


                { //NOTE
                    type == "note" ?
                        (
                            <p
                                className={"wrap-break-word font-light text-gray-500 h-full"}
                                onClick={() => router.push(id)}
                            >
                                {data.content ? (data.content as string).split('\n', 22).join('\n') : ""}
                            </p>
                        )
                        : ""
                }


            </div>

            <Handle type="source" position={Position.Bottom}
                    onMouseEnter={() => setHoveringOverItem(ConnectionTypes.Bottom )}
                    onMouseLeave={() => setHoveringOverItem(null)}
                    className={ outgoingConnections.length > 0 || hoveringOverItem ==  ConnectionTypes.Bottom
                                ? "opacity-100" : "opacity-0"}/>
        </div>
    );
}