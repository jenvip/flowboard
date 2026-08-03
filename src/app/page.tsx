import { BoardProvider } from "@/context/BoardContext";
import { BoardShell } from "@/components/board/BoardShell";

export default function Home() {
  return (
    <BoardProvider>
      <BoardShell />
    </BoardProvider>
  );
}
