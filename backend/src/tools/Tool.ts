export interface ToolContext {
    conversationId: string;
    customerId: string;
}

export interface Tool {
    name: string;
    description: string;
    parameters: any; // A JSON Schema describing the arguments the tool expects
    execute(args: any, context: ToolContext): Promise<any>;
}
