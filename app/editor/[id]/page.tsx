import { use } from 'react';
import EditorClient from './EditorClient';

export default async function EditorPage({ params }: { params: { id: string } }) {
  const id = await Promise.resolve(params.id);
  return <EditorClient projectId={id} />;
}