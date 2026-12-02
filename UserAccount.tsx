import { useEffect, useState } from 'react';
import { Icon } from './App';
import { merchantStore, readLocal, syncCatalog, writeLocal } from './prototypeBridge';

export type UserAccount = { id: string; name: string; email: string; username: string; businessMerchant: number | null; clothingFocus?: string };
const KEY = 'thread-user-account';
const field = 'mt-2 min-h-12 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-purple-600';
export function useAccount() {
  const [account, setAccount] = useState<UserAccount | null>(() => readLocal(KEY, null));
  const [error, setError] = useState('');
  useEffect(() => {
    const sync = () => setAccount(readLocal(KEY, null));
    window.addEventListener('account-change', sync);
    return () => window.removeEventListener('account-change', sync);
  }, []);
  function saveAccount(next: UserAccount) {
    if (!writeLocal(KEY, next)) { setError('Browser storage is unavailable. Your profile could not be saved.'); return false; }
    setAccount(next); window.dispatchEvent(new Event('account-change')); setError(''); return true;
  }
  return { account, saveAccount, error };
}
export function AccountSignup({ onDone }: { onDone: () => void }) {
  const { saveAccount, error } = useAccount();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  return <main className="mx-auto max-w-lg px-6 py-12 md:py-16">
    <span className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-lilac-soft text-purple-900"><Icon name="user" className="w-7 h-7"/></span>
    <p className="text-xs font-medium uppercase tracking-widest text-purple-900">YOUR STYLE. YOUR PEOPLE.</p>
    <h1 className="mt-3 text-4xl font-semibold tracking-tight">Make yourself at home.</h1>
    <p className="mb-7 mt-4 text-sm leading-7 text-muted">Create your user account to start your fashion story. You can also set up a separate business workspace from Profile.</p>
    <form onSubmit={e => {
      e.preventDefault();
      if (saveAccount({ id: `user-${Date.now()}`, name: name.trim(), email: email.trim(), username: username.trim(), businessMerchant: null })) onDone();
    }} className="space-y-5">
      <label className="block text-sm font-medium">Your name<input autoComplete="name" required pattern={'.*\\S.*'} value={name} onChange={e => setName(e.target.value)} placeholder="What should we call you?" className={field}/></label>
      <label className="block text-sm font-medium">Email address<input autoComplete="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className={field}/></label>
      <label className="block text-sm font-medium">Username<input autoComplete="username" required pattern="[a-zA-Z0-9_.]{3,24}" title="Use 3–24 letters, numbers, underscores, or periods" value={username} onChange={e => setUsername(e.target.value)} placeholder="yourstyle" className={field}/></label>
      <button className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-white focus-visible:ring-2 focus-visible:ring-purple-600">Create personal profile <Icon name="arrow" className="w-4 h-4"/></button>
    </form>
    {error && <p role="alert" className="mt-4 text-sm text-live">{error}</p>}
    <p className="mt-5 text-xs leading-6 text-muted">Prototype sign-up: profile details stay in this browser. This is not secure authentication; use fictional information. No password is collected.</p>
  </main>;
}
export function BusinessRegistration({ onDone }: { onDone: (merchant: number) => void }) {
  const { account, saveAccount, error } = useAccount();
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('Everyday clothing');
  const [failure, setFailure] = useState('');
  if (!account) return <p className="p-8 text-sm text-muted">Create your personal profile before registering a business.</p>;
  return <main className="mx-auto max-w-2xl px-6 py-10">
    <p className="text-xs font-medium uppercase tracking-widest text-purple-900">BUSINESS ACCOUNT SETUP</p>
    <h1 className="mt-3 text-4xl font-semibold tracking-tight">Turn your style into a business.</h1>
    <p className="mt-4 text-sm leading-7 text-muted">Create a separate workspace for your clothing shop. Your user account stays focused on shopping and your profile. This prototype links the workspaces locally; it does not yet support separate sign-in credentials.</p>
    <div className="my-7 flex items-center gap-3 rounded-xl bg-lilac-soft p-4"><span className="grid h-11 w-11 place-items-center rounded-full bg-white text-sm font-semibold">{account.name[0]}</span><div><p className="text-sm font-semibold">{account.name} · @{account.username}</p><p className="mt-1 text-sm text-muted">{account.email}</p></div><Icon name="check" className="ml-auto w-5 h-5 text-purple-900"/></div>
    <form onSubmit={e => {
      e.preventDefault();
      if (account.businessMerchant !== null) { onDone(account.businessMerchant); return; }
      const store = merchantStore();
      const id = store.shops.length;
      const next = { ...store, shops: [...store.shops, { name: name.trim(), email: account.email, city: city.trim(), verification: 'Not submitted', document: '', tier: 'Standard' as const, expires: '', days: 0, trialDay: 1, minutes: 0 }] };
      if (!writeLocal('thread-merchant-v1', next)) { setFailure('Browser storage is unavailable. Your business registration was not saved.'); return; }
      if (!saveAccount({ ...account, businessMerchant: id, clothingFocus: category })) { writeLocal('thread-merchant-v1', store); return; }
      syncCatalog();
      onDone(id);
    }} className="space-y-5 rounded-2xl border border-line bg-white p-6">
      <label className="block text-sm font-medium">Business / shop name<input required value={name} onChange={e => setName(e.target.value)} placeholder="Your clothing label" className={field}/></label>
      <label className="block text-sm font-medium">City / municipality<input required value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Quezon City" className={field}/></label>
      <label className="block text-sm font-medium">Clothing focus<select value={category} onChange={e => setCategory(e.target.value)} className={field}>{['Everyday clothing', 'Womenswear', 'Menswear', 'Streetwear', 'Linen & essentials'].map(c => <option key={c}>{c}</option>)}</select></label>
      <p className="text-sm leading-6 text-muted">You’ll choose a membership and complete merchant verification next. Annual prices remain unconfirmed. No subscription is charged by this registration.</p>
      <label className="flex min-h-11 items-start gap-3 text-sm leading-6 text-muted"><input type="checkbox" required className="mt-1.5"/>My business sells eligible clothing and fashion products only, excluding illegal products.</label>
      <button className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-white focus-visible:ring-2 focus-visible:ring-purple-600">Create business workspace <Icon name="arrow" className="w-4 h-4"/></button>
      {(failure || error) && <p role="alert" className="text-sm text-live">{failure || error}</p>}
      <p className="text-xs leading-5 text-muted">Local prototype only. No real business registration, identity verification, or account authentication is performed.</p>
    </form>
  </main>;
}
