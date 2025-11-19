import { llm } from '@livekit/agents';
import type { IAgentContext } from "../types/agent.js";
import { errorStringify } from "../../constants.js";
import { formatInTimeZone } from "date-fns-tz";


export interface IToolContext extends IAgentContext {
  toolName: string;
}

export const createToolWrapper = (
 params:any
) => {
  return (context: IToolContext) => {
    console.log('createToolWrapperpp-------', context);
    return llm.tool({
      description: params.description,
      parameters: params.inputSchema,
      // toModelOutput: (result: OUTPUT) => {
      //   return {
      //     type: "json",
      //     value: {
      //       ...pick(result, ["success", "error"]),
      //       //@ts-ignore
      //       ...result.modelVisibleData,
      //     },
      //   };
      // },
      // onInputStart: (input) => {
      //   tool.onInputStart?.(input, context);
      // },
      // onInputDelta: (delta) => {
      //   tool.onInputDelta?.(delta, context);
      // },
      // onInputAvailable: (input) => {
      //   tool.onInputAvailable?.(input, context);
      // },
      execute: async (input: any) => {
        console.log('execute-------', context);
        context.logger.info(`[tool]:  input: ${context.toolName} %o`, {
          input,
        });
        try {
          const result = await params.execute(input, {},context);
          context.logger.info(`[tool]:  result: ${context.toolName} %o`, {
            result,
          });
          return result;
        } catch (error) {
          context.logger.error(
            `[tool]: error result ${context.toolName} %o`,
            { error: errorStringify(error) },
          );

          let errorMessage = "unknown error when execute tool";
          if (error instanceof Error) {
            errorMessage = error.message;
          } else if (typeof error === "object" && error !== null) {
            if ("message" in error && typeof error.message === "string") {
              errorMessage = error.message;
            } else if ("code" in error && "message" in error) {
              errorMessage = `[${error.code}] ${error.message}`;
            } else {
              errorMessage = JSON.stringify(error);
            }
          } else {
            errorMessage = String(error);
          }

          return {
            success: false,
            error: errorMessage,
            ...(typeof error === "object" && error !== null &&
                "requestDetails" in error
              ? { requestDetails: error.requestDetails }
              : {}),
          };
        }
      },
    });
  };
};

export type ToolFactory = ReturnType<typeof createToolWrapper>;

export function padTimezone(date: string, timezone: string) {
  if (date.includes("Z")) {
    return date;
  }
  return formatInTimeZone(date, timezone, "yyyy-MM-dd'T'HH:mm:ssXXX");
}

export const searchLimit = 10;


export enum ReplyType {
  PROGRESS = "PROGRESS",
  COMPLETION = "COMPLETION",
}


//创建/更新/删除操作的最大限制
export const maxCreateUpdateDeleteLimit = 10;
