import { notFound } from "next/navigation";

/** Any unknown path inside a language (`/id/xyz`, or `/xyz` rewritten to `/en/xyz`) shows that language's 404. */
export default function CatchAll() {
  notFound();
}
