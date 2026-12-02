export interface Option {
    label: string;
    value: string;
}

export interface Question {
    id: string;
    text: string;
    options: Option[];
}

export interface CategoryFlow {
    questions: Question[];
}

export const DecisionKnowledge: Record<string, CategoryFlow> = {
    "laptops": {
        questions: [
            {
                id: "os",
                text: "Which operating system do you prefer?",
                options: [
                    { label: "Mac", value: "Apple MacBook" },
                    { label: "Windows", value: "Windows" },
                    { label: "Chromebook", value: "Chromebook" }
                ]
            },
            {
                id: "use_case",
                text: "What will you primarily use this laptop for?",
                options: [
                    { label: "Programming", value: "programming" },
                    { label: "Gaming", value: "gaming" },
                    { label: "Everyday use", value: "everyday use" }
                ]
            },
            {
                id: "price",
                text: "What is your budget?",
                options: [
                    { label: "Under £500", value: "under £500" },
                    { label: "£500 - £1000", value: "under £1000" },
                    { label: "Over £1000", value: "" }
                ]
            }
        ]
    },
    "phones": {
        questions: [
            {
                id: "os",
                text: "Which operating system do you prefer?",
                options: [
                    { label: "iOS (Apple)", value: "Apple iPhone" },
                    { label: "Android", value: "Android" }
                ]
            },
            {
                id: "camera",
                text: "How important is the camera?",
                options: [
                    { label: "Very important", value: "pro camera" },
                    { label: "Not very important", value: "" }
                ]
            }
        ]
    }
};
