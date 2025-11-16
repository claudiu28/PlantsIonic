export type OfflineItem<T> = {
    type: "create" | "update" | "delete";
    data: T
}