export const formatDateToIndexedDbRange = (date: Date | null) => {
  return date?.toISOString().split("T")[0];
}
