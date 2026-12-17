"use client";
import { Globe, Link2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function extractHost(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.hostname.replace(/^www\./, "");
    }
  } catch {
    return null;
  }
  return null;
}

export function WishlistFields({ urls, onChange }: { urls: string[]; onChange: (u: string[]) => void }) {
  return (
    <div className="space-y-3">
      {urls.map((u, i) => {
        const host = extractHost(u);
        return (
          <div key={i} className="space-y-1">
            <div className="flex items-center justify-between">
              <Label htmlFor={`wl${i}`} className="mb-0 text-xs text-zinc-300">
                <Link2 className="mr-1.5 inline h-3.5 w-3.5 text-muted" />
                Wish list pick {i + 1}
              </Label>
              {host && (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                  <Globe className="h-3 w-3" /> {host}
                </span>
              )}
            </div>
            <Input
              id={`wl${i}`}
              type="url"
              required
              placeholder="https://example.com/gift-idea"
              value={u}
              onChange={(e) => onChange(urls.map((x, j) => (j === i ? e.target.value : x)))}
            />
          </div>
        );
      })}
    </div>
  );
}
