import { ICommonContext } from "../../agent/types/agent.js";
import { CalendarService } from "./calendar.js";
import { CombinedService } from "./combined.js";
import { MealPlanService } from "./mealPlan.js";
import { RecipeService } from "./recipe.js";
import { ShoppingItemService } from "./shoppingItem.js";
import { TaskService } from "./task.js";

export class ServiceFactory {
    private context: Omit<ICommonContext, "services">;
    private calendarService: CalendarService;
    private taskService: TaskService;
    private combinedService: CombinedService;
    private recipeService: RecipeService;
    private mealPlanService: MealPlanService;
    private shoppingService: ShoppingItemService;
    constructor(context: Omit<ICommonContext, "services">) {
        this.context = context;
        this.calendarService = new CalendarService(this.context);
        this.taskService = new TaskService(this.context);
        this.recipeService = new RecipeService(this.context);
        this.mealPlanService = new MealPlanService(this.context);
        this.shoppingService = new ShoppingItemService(this.context);
        this.combinedService = new CombinedService(this.context,{
            calendarService: this.calendarService,
            taskService: this.taskService,
            recipeService: this.recipeService,
            mealPlanService: this.mealPlanService,
            shoppingService: this.shoppingService,
        });

    }

    // Get all services as an object
    getAllServices() {
        return {
            calendar: this.calendarService,
            task: this.taskService,
            combined: this.combinedService,
            recipe: this.recipeService,
            mealPlan: this.mealPlanService,
            shopping: this.shoppingService,
        };
    }

    // Cleanup method to release references and prevent memory leaks
    dispose() {
        // @ts-ignore - Clear references to allow garbage collection
        this.calendarService = null;
        // @ts-ignore
        this.taskService = null;
        // @ts-ignore
        this.localService = null;
        // @ts-ignore
        this.combinedService = null;
        // @ts-ignore
        this.recipeService = null;
        // @ts-ignore
        this.mealPlanService = null;
        // @ts-ignore
        this.shoppingService = null;
        // @ts-ignore
        this.context = null;
    }
}

// Export a default instance for convenience
// export const serviceFactory = new ServiceFactory();

// Export test utilities
