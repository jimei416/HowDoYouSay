import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
};

export const BrandMark = ({ className }: BrandMarkProps) => {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn("h-12 w-12", className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="4" y="4" width="56" height="56" rx="18" fill="#10B981" />
      <path
        d="M24 18L17 24.6V39.4L24 46"
        stroke="white"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M29 46L36 18"
        stroke="white"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M42 25C45.8 27.4 48 31.3 48 35.5C48 39.7 45.8 43.6 42 46"
        stroke="white"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
