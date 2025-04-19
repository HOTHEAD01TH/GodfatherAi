import EditorClient from './EditorClient';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function EditorPage({ params, searchParams }: PageProps) {
  const [{ id }, _] = await Promise.all([params, searchParams]);
  return <EditorClient projectId={id} />;
}