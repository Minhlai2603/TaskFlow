import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { searchTasks, searchGlobalTasks } from "../apis/task-search";

export function useTaskSearch(workspaceId: string, query: string) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300); // 300ms debounce as per PRD

    return () => {
      clearTimeout(handler);
    };
  }, [query]);

  return useQuery({
    queryKey: ["tasks", "search", workspaceId, debouncedQuery],
    queryFn: () => searchTasks(workspaceId, debouncedQuery),
    enabled: !!workspaceId && debouncedQuery.trim().length > 0,
    staleTime: 1000 * 60, // 1 minute
  });
}

export function useGlobalTaskSearch(query: string) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [query]);

  return useQuery({
    queryKey: ["tasks", "search-global", debouncedQuery],
    queryFn: () => searchGlobalTasks(debouncedQuery),
    enabled: debouncedQuery.trim().length > 0,
    staleTime: 1000 * 60,
  });
}
