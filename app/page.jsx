import Landing from './landing.jsx';
import { initialHomeMarkup } from '../lib/landing.mjs';
import { connection } from 'next/server';

export default async function Page() {
  await connection();
  return <Landing initialMarkup={initialHomeMarkup()} />;
}
