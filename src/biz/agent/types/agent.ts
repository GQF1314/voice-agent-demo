import { CalendarService } from "../../services/actual/calendar.js";
import { TaskService } from "../../services/actual/task.js";
import { CombinedService } from "../../services/actual/combined.js";
import { RecipeService } from "../../services/actual/recipe.js";
import { MealPlanService } from "../../services/actual/mealPlan.js";
import { ShoppingItemService } from "../../services/actual/shoppingItem.js";
import { familyId, params, timeZone, userId } from "../../constants.js";
import {ServiceFactory} from "../../services/actual/serviceFactory.js";
import { addDays } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";
export interface ICommonContext {
    traceId: string;
    familyId: string;
    chatInfo: any;
    familyInfo: any;
    userBrief: any;
    userId: string;
    summary: string;
    timeZone: string;
    logger: {
        info: (message: string, ...args: any[]) => void;
        error: (message: string, ...args: any[]) => void;
        warn: (message: string, ...args: any[]) => void;
        debug: (message: string, ...args: any[]) => void;
        trace: (message: string, ...args: any[]) => void;
    };
    services: {
        calendarService: CalendarService,
        taskService: TaskService,
        combinedService: CombinedService,
        recipeService: RecipeService,
        mealPlanService: MealPlanService,
        shoppingService: ShoppingItemService,
        // conversationService:ConversationService
    }
}
export interface IAgentContext extends ICommonContext {
    agentName: AgentName;
}

export const getMockContext = (): ICommonContext => {
    const mockLogger = {
        info: (message: string, ...args: any[]) => {
            console.log(message, args);
        },
        error: (message: string, ...args: any[]) => {
            console.error(message, args);
        },
        warn: (message: string, ...args: any[]) => {
            console.warn(message, args);
        },
        debug: (message: string, ...args: any[]) => {
            console.debug(message, args);
        },
        trace: (message: string, ...args: any[]) => {
            console.trace(message, args);
        },
    };
    const { environment, recent_messages } = params;
    const {
        chat_info,
        family_info,
        user_brief,
    } = environment;
    const commonContext: Omit<ICommonContext, "services"> = {
        familyInfo: family_info ?? {},
        userBrief: user_brief ?? {},
        chatInfo: chat_info ?? {},
        familyId: familyId,
        userId: userId,
        timeZone: timeZone,
        logger: mockLogger,
        traceId: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
        summary: ``,
    };
    const serviceFactory = new ServiceFactory(commonContext);
    const services = serviceFactory.getAllServices();
    const Contextservices = {
        calendarService: services.calendar,
        taskService: services.task,
        combinedService: services.combined,
        recipeService: services.recipe,
        mealPlanService: services.mealPlan,
        shoppingService: services.shopping,
    };
    return {
        ...commonContext,
        services: Contextservices,
    }
}

export type AgentName = 'calendar' | 'task' | 'super' | 'recipe_and_meal_plan' | 'self' | 'chat' | 'shopping_list';
export const agentNames: AgentName[] = ['calendar', 'task', 'super', 'recipe_and_meal_plan', 'self', 'chat', 'shopping_list'];
export enum AgentNameEnum {
    calendar = 'calendar',
    task = 'task',
    super = 'super',
    recipe_and_meal_plan = 'recipe_and_meal_plan',
    //self = 'self',
    chat = 'chat',
    shopping_list = 'shopping_list',
}


export const mockContext: ICommonContext = getMockContext();


export function getEnvironmentInfoJson(context: ICommonContext) {
    const { familyInfo, userBrief,timeZone, userId } = context;
        const currentDate = new Date();
        const upcoming8Days = Array.from({ length: 8 }).map((_, index) => {
            const newDate = addDays(currentDate, index);
            const isoDate = formatInTimeZone(newDate, timeZone, "yyyy-MM-dd'T'HH:mm:ssXXX");
            const weekday = formatInTimeZone(newDate, timeZone, "EEEE");
            return {
                weekday,
                isoDate,
            };
        });
    
    const myInfo = familyInfo.roles.find((member: any) => member.user_id === userId);
    const envInfoJson = {
        familyName: familyInfo.name,
        familyMembers: familyInfo.roles.map((member: any) => ({
            roleName: member.role_name,
            name: member.role_nickname,
            roleId: member.family_role_id,
        })),
        myName: myInfo?.role_nickname,
        myRole: myInfo?.family_role_id,
        familyAddress: familyInfo.location,
        currentTaskLists: userBrief.task.task_lists?.map((taskList: any) => ({
            listName: taskList.name,
            listId: taskList.task_list_id,
            description: taskList.description,
        })),
        currentTime: `${upcoming8Days[0]?.weekday}, ISO format: ${upcoming8Days[0]?.isoDate}`,
        upcoming7Days: upcoming8Days.slice(1).map((day) => `${day.weekday},ISO format: ${day.isoDate}`).join("\n"),
        currentTimeZone: timeZone,
        userLanguage: 'en-US',
    } as const;
    return envInfoJson;
}
export function getEnvironmentInfo(context: ICommonContext) {
    return `
    # Please refer to the following information when using tools or replying to the user: 
    The following data contains family ID, family name, home location (family address), timezone, family members, and some basic information.
     ${JSON.stringify(getEnvironmentInfoJson(context), ['upcoming7Days'])}`;
}