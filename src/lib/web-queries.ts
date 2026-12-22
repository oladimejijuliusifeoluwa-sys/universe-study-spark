// The website's reads, keyed so a write can refresh exactly the lists it changed.
import { queryOptions } from "@tanstack/react-query";

import { api, FACULTIES, type Faculty, type FeedFilter, type Level } from "@/lib/web-api";

export const homeQuery = queryOptions({ queryKey: ["home"], queryFn: api.home });
export const profileQuery = queryOptions({ queryKey: ["profile"], queryFn: api.profile });

export const coursesQuery = (faculty?: Faculty, level?: Level) =>
  queryOptions({
    queryKey: ["courses", faculty ?? null, level ?? null],
    queryFn: () => api.courses({ ...(faculty ? { faculty } : {}), ...(level ? { level } : {}) }),
    staleTime: 60_000,
  });

export const courseQuery = (courseId: string) => queryOptions({ queryKey: ["course", courseId], queryFn: () => api.course(courseId) });
export const materialQuery = (materialId: string) =>
  queryOptions({ queryKey: ["material", materialId], queryFn: () => api.material(materialId) });
export const postsQuery = (filter: FeedFilter, courseId: string | null) =>
  queryOptions({ queryKey: ["posts", filter, courseId], queryFn: () => api.posts(filter, courseId) });
export const postQuery = (postId: string) => queryOptions({ queryKey: ["post", postId], queryFn: () => api.post(postId) });

export function asFaculty(value: string | undefined): Faculty | undefined {
  return FACULTIES.find((f) => f === value);
}
export function asLevel(value: number | undefined): Level | undefined {
  return value === 100 || value === 200 ? value : undefined;
}
