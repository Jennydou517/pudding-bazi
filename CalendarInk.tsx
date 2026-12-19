export function Ink({ id }: { id: number }) {
  return (
    <svg
      className={"ink ink" + id}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {id === 1 ? (
        <g transform="rotate(-9 16 16)">
          <path
            fill="#dceee3"
            d="M3 6Q10 4 16 9Q21 5 29 7L28 26Q22 24 16 28Q10 24 3 25Z"
          />
          <path d="M16 9V27M6 12l6 1M6 16l5 1M20 15l5-1M20 19l4-1" />
          <path fill="#ffcd71" d="M23 1l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" />
        </g>
      ) : id === 2 ? (
        <g transform="rotate(9 16 16)">
          <path
            fill="#ffc1bc"
            d="M16 28C10 23 1 18 3 10Q6 1 16 11C23-1 34 10 26 19Z"
          />
          <path stroke="white" d="M7 13q0-3 3-3" />
          <path d="M25 2l1 2m3 2 2-1" />
        </g>
      ) : (
        <g>
          <path fill="#cde6fc" d="M2 15L30 4 21 28 14 20 9 25 10 18Z" />
          <path d="M10 18L30 4 14 20M3 24l-2 2m5 1-3 3" />
        </g>
      )}
    </svg>
  );
}
export function CatNote() {
  return (
    <svg
      width="78"
      height="37"
      viewBox="0 0 90 42"
      fill="none"
      stroke="#704e38"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        stroke="#c3934c"
        d="M2 33q9 1 15-2m52 1 18 1M8 11l2 5 5 1-5 2-2 5-2-5-4-2 4-1Z"
      />
      <path
        fill="#fff7e2"
        d="M21 32Q17 24 22 17L23 4Q25 1 36 11Q46 8 53 11L65 3Q68 2 66 18Q72 25 66 32Z"
      />
      <path
        fill="#ecb469"
        stroke="none"
        d="M24 7l1 10 8-5ZM55 12l9-6-1 11ZM39 11q4 14 6-1l5 1q-3 14-4 3l-2 2Z"
      />
      <path d="M33 20v3m22-3v3m-15 2q2 3 4 0 2 3 4 0m-5-2h2l-1 2ZM27 24l-11-2m11 5-10 1m44-4 11-1m-10 4 10 2" />
      <path
        fill="#fff7e2"
        d="M25 33c0-8 13-7 12 1s-13 7-12-1ZM52 33c0-8 13-7 12 1s-13 7-12-1Z"
      />
      <path stroke="#c3934c" d="M75 13q6-7 8-2t-6 6l8 1" />
    </svg>
  );
}
