import type { ICommonContext } from "../../agent/types/agent.js";
import { ErrorCode, FamilyIDHeaderKey, TimezoneHeaderKey, TraceIDHeaderKey, UserIDHeaderKey } from "../../constants.js";


const BaseUrl = 'https://smart-domi.app/api/v1';
export abstract class BaseService {
    private readonly baseUrl: string = BaseUrl;
    constructor(public readonly context: Omit<ICommonContext, "services">) {
        this.context = context;
    }
    request = async <T>(url: string, method: string, params: {
        data?: Record<string, any>;
        query?: Record<string, any>;
    }): Promise<T> => {
        const queryString = new URLSearchParams(params.query).toString();
        const { familyId, userId, timeZone, traceId } = this.context;
        const reqUrl = `${this.baseUrl}${url}${queryString ? `?${queryString}` : ""
            }`;
        const headers = {
            "Content-Type": "application/json",
            [FamilyIDHeaderKey]: familyId,
            [UserIDHeaderKey]: userId,
            [TimezoneHeaderKey]: timeZone,
            [TraceIDHeaderKey]: traceId,
            "Authorization": `Bearer eyJhbGciOiJIUzI1NiIsImtpZCI6Ikd2VE5GamxSVlJBdTRUanAiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2xxY3l2YWlpcmJ3YnpudnN2bHd1LnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiJhN2EyZGZiOS0wOTk1LTQ4OWEtOTI5ZS04OGJlMDZlMWJmMmYiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzYzMzgxNDE5LCJpYXQiOjE3NjMwMjE0MTksImVtYWlsIjoiZGR5ejE5OTNAZ21haWwuY29tIiwicGhvbmUiOiIiLCJhcHBfbWV0YWRhdGEiOnsicHJvdmlkZXIiOiJlbWFpbCIsInByb3ZpZGVycyI6WyJlbWFpbCIsImdvb2dsZSJdfSwidXNlcl9tZXRhZGF0YSI6eyJhdmF0YXJfdXJsIjoiaHR0cHM6Ly9saDMuZ29vZ2xldXNlcmNvbnRlbnQuY29tL2EvQUNnOG9jSldEZUtJTkRpN0I5MWFuNi1jbk9zWk1xUmR3all1SHptSmRmVS1CSWQ2SXJzY0FRPXM5Ni1jIiwiZW1haWwiOiJkZHl6MTk5M0BnbWFpbC5jb20iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwiZnVsbF9uYW1lIjoi6KKB56ugIiwiaXNzIjoiaHR0cHM6Ly9hY2NvdW50cy5nb29nbGUuY29tIiwibmFtZSI6IuiigeeroCIsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwicGljdHVyZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0pXRGVLSU5EaTdCOTFhbjYtY25Pc1pNcVJkd2pZdUh6bUpkZlUtQklkNklyc2NBUT1zOTYtYyIsInByb3ZpZGVyX2lkIjoiMTEwOTIyMzY1OTUyODM4MzEzODUzIiwic3ViIjoiMTEwOTIyMzY1OTUyODM4MzEzODUzIiwidGltZXpvbmUiOiJBc2lhL1NoYW5naGFpIn0sInJvbGUiOiJhdXRoZW50aWNhdGVkIiwiYWFsIjoiYWFsMSIsImFtciI6W3sibWV0aG9kIjoicGFzc3dvcmQiLCJ0aW1lc3RhbXAiOjE3NjI1MjA1Mjh9XSwic2Vzc2lvbl9pZCI6IjYxZjFiMWVhLTI3NGQtNDgyNC1hZDM3LTM0OWI0NWQ1MTFiZiIsImlzX2Fub255bW91cyI6ZmFsc2V9._077Q5ZbAvA3uXpKxVLGNrFw_qZU59GGvvs_8FaIdZE`,
        }

        let response: Response;


        try {
            response = await fetch(
                reqUrl,
                {
                    method,
                    body: JSON.stringify(params.data),
                    headers,
                },
            );
        } catch (fetchError) {
            // 获取更详细的网络错误信息
            const isNetworkError = fetchError instanceof TypeError && 
                (fetchError.message.includes('fetch') || 
                 fetchError.message.includes('network') ||
                 fetchError.message.includes('ECONNREFUSED') ||
                 fetchError.message.includes('ENOTFOUND') ||
                 fetchError.message.includes('ETIMEDOUT'));

            this.context.logger.error(`[api]: fetch request failed: %o`, {
                reqUrl,
                method,
                params,
                headers,
                error: fetchError,
                errorMessage: fetchError instanceof Error
                    ? fetchError.message
                    : String(fetchError),
                errorName: fetchError instanceof Error
                    ? fetchError.name
                    : "Unknown",
                errorStack: fetchError instanceof Error
                    ? fetchError.stack
                    : undefined,
                isNetworkError,
                errorCode: (fetchError as any)?.code,
                errorErrno: (fetchError as any)?.errno,
                errorSyscall: (fetchError as any)?.syscall,
                errorHostname: (fetchError as any)?.hostname,
                errorPort: (fetchError as any)?.port,
                timestamp: new Date().toISOString(),
            });

            // Provide more detailed error information
            const errorMessage = fetchError instanceof Error
                ? `unknown error when request: ${fetchError.message}`
                : `unknown error when request: ${String(fetchError)}`;

            throw {
                code: ErrorCode.UNKNOWN_SERVER_ERROR,
                message: errorMessage,
                originalError: fetchError,
                requestDetails: {
                    url: reqUrl,
                    method,
                    baseUrl: this.baseUrl,
                    endpoint: url,
                },
            };
        }
        const contentType = response.headers.get("content-type");
        const headersObj = Object.fromEntries(response.headers.entries());

        if (contentType?.includes("application/json")) {
            const data = (await response.json()) as any;
            if (![200, 0].includes(data.code)) {
                this.context.logger.error(`[api]: request from tool error: %o`, {
                    reqUrl,
                    method,
                    params,
                    data,
                    headersObj
                });
                throw {
                    code: ErrorCode.UNEXPECTED_RESPONSE_TYPE,
                    message:
                        `unexpected  tool request error: ${data?.message}`,
                };
            }

            this.context.logger.info(`[api]: request from tool success: %o`, {
                reqUrl,
                method,
                params,
                data,
                headersObj
            });
            return data;
        } else {
            const textData = await response.text();
            const headersObj = Object.fromEntries(response.headers.entries());

            this.context.logger.error(`[api]: request from tool error: %o`, {
                reqUrl,
                method,
                params,
                resp: textData,
                respLength: textData.length,
                contentType,
                status: response.status,
                statusText: response.statusText,
                responseOk: response.ok,
                responseType: response.type,
                responseUrl: response.url,
                responseRedirected: response.redirected,
                repHeaders: headersObj,
                hasResponseBody: !!textData,
                timestamp: new Date().toISOString(),
                // 服务器环境信息
                environment: {
                    nodeVersion: process.version,
                    platform: process.platform,
                    arch: process.arch,
                }
            });
            throw {
                code: ErrorCode.UNEXPECTED_RESPONSE_TYPE,
                message:
                    `unexpected network error`,
            };
        }
    };
}