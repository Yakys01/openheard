import { Button } from "@openheard/ui/components/button";
import { DotsThreeIcon, PlusIcon } from "@phosphor-icons/react";
import { createFileRoute, useLoaderData, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { SectionHead } from "@/components/admin/panel";
import { deleteBoard, deleteTag, saveBoard, saveTag } from "@/functions/settings";
import { PageHead } from "@/routes/dashboard/settings";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@openheard/ui/components/dropdown-menu";

export const Route = createFileRoute("/dashboard/settings/boards")({
  head: () => ({ meta: [{ title: "Tableros y etiquetas · configuración" }] }),
  component: Boards,
});

const input = "h-8 rounded-lg border border-input bg-card px-2.5 text-[13px] outline-none placeholder:text-faint focus:border-ring/60";

function Boards() {
  const root = useLoaderData({ from: "__root__" });
  const router = useRouter();
  const [newBoard, setNewBoard] = useState<{ name: string; description: string } | null>(null);
  const [newTag, setNewTag] = useState<string | null>(null);

  function fire<T>(fn: () => Promise<T>, ok?: string) {
    if (ok) toast.success(ok);
    fn()
      .then(() => router.invalidate())
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "No funcionó");
        router.invalidate();
      });
  }

  return (
    <>
      <PageHead title="Tableros y etiquetas" sub="Los tableros agrupan publicaciones. Las etiquetas las cruzan." />

      <SectionHead
        title="Tableros"
        right={
          <Button variant="secondary" size="sm" onClick={() => setNewBoard({ name: "", description: "" })}>
            <PlusIcon weight="bold" className="size-3" /> Nuevo tablero
          </Button>
        }
      />
      {root.boards.map((b) => (
        <BoardRow key={b.id} board={b} onSave={(name, description) => fire(() => saveBoard({ data: { id: b.id, name, description } }), "Tablero actualizado")} onDelete={() => confirm(`¿Eliminar "${b.name}"?`) && fire(() => deleteBoard({ data: { id: b.id } }), "Tablero eliminado")} />
      ))}
      {newBoard ? (
        <form
          className="flex items-center gap-2 border-t py-3"
          onSubmit={(e) => {
            e.preventDefault();
            fire(() => saveBoard({ data: newBoard }), "Tablero añadido");
            setNewBoard(null);
          }}
        >
          <input autoFocus placeholder="Nombre del tablero" value={newBoard.name} onChange={(e) => setNewBoard({ ...newBoard, name: e.target.value })} className={`${input} w-48`} />
          <input placeholder="Descripción de una línea" value={newBoard.description} onChange={(e) => setNewBoard({ ...newBoard, description: e.target.value })} className={`${input} flex-1`} />
          <Button size="sm" type="submit" disabled={!newBoard.name.trim()}>
            Añadir
          </Button>
          <Button size="sm" variant="ghost" type="button" onClick={() => setNewBoard(null)}>
            Cancelar
          </Button>
        </form>
      ) : null}

      <div className="pt-8">
        <SectionHead
          title="Etiquetas"
          right={
            <Button variant="secondary" size="sm" onClick={() => setNewTag("")}>
              <PlusIcon weight="bold" className="size-3" /> Nueva etiqueta
            </Button>
          }
        />
      </div>
      {root.tags.length === 0 && newTag === null ? <p className="border-t py-4 text-sm text-faint">Aún no hay etiquetas.</p> : null}
      {root.tags.map((t) => (
        <div key={t.id} className="flex items-center gap-3 border-t py-2.5">
          <span className="inline-flex h-[22px] items-center rounded-md border border-input bg-secondary px-2 text-xs">{t.name}</span>
          <span className="flex-1" />
          <More onDelete={() => fire(() => deleteTag({ data: { id: t.id } }), "Etiqueta eliminada")} />
        </div>
      ))}
      {newTag !== null ? (
        <form
          className="flex items-center gap-2 border-t py-3"
          onSubmit={(e) => {
            e.preventDefault();
            fire(() => saveTag({ data: { name: newTag } }), "Etiqueta añadida");
            setNewTag(null);
          }}
        >
          <input autoFocus placeholder="Nombre de la etiqueta" value={newTag} onChange={(e) => setNewTag(e.target.value)} className={`${input} w-48`} />
          <Button size="sm" type="submit" disabled={!newTag.trim()}>
            Añadir
          </Button>
          <Button size="sm" variant="ghost" type="button" onClick={() => setNewTag(null)}>
            Cancelar
          </Button>
        </form>
      ) : null}
    </>
  );
}

function BoardRow({ board, onSave, onDelete }: { board: { id: string; name: string; description: string | null; count: number }; onSave: (name: string, description: string) => void; onDelete: () => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(board.name);
  const [description, setDescription] = useState(board.description ?? "");
  if (editing) {
    return (
      <form
        className="flex items-center gap-2 border-t py-3"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(name, description);
          setEditing(false);
        }}
      >
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} className={`${input} w-48`} />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descripción de una línea" className={`${input} flex-1`} />
        <Button size="sm" type="submit" disabled={!name.trim()}>
          Guardar
        </Button>
        <Button size="sm" variant="ghost" type="button" onClick={() => setEditing(false)}>
          Cancelar
        </Button>
      </form>
    );
  }
  return (
    <div className="flex items-center gap-3.5 border-t py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[13px] font-semibold">{board.name}</span>
        <span className="text-xs text-faint">{board.description || "Sin descripción"}</span>
      </div>
      <span className="text-xs text-faint tabular-nums">
        {board.count} {board.count === 1 ? "publicación" : "publicaciones"}
      </span>
      <More onEdit={() => setEditing(true)} onDelete={onDelete} />
    </div>
  );
}

function More({ onEdit, onDelete }: { onEdit?: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex size-[26px] items-center justify-center rounded-md text-faint outline-none hover:bg-accent hover:text-foreground">
        <DotsThreeIcon weight="bold" className="size-3.5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-32">
        {onEdit ? <DropdownMenuItem onClick={onEdit}>Editar</DropdownMenuItem> : null}
        <DropdownMenuItem onClick={onDelete} className="text-destructive">
          Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
