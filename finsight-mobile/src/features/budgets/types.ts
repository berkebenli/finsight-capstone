export type Budget = {
    id: string;
    user_id: string;
    category_id?: string | null;
    limit_amount: number;
    spent_amount: number;
    period: string;
    created_at: string;
};
