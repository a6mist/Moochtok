import { useMemo, useState } from 'react';
import { Button, Icon, LiveIndicator, MembershipBadge, Photo, WorkspaceSwitcher } from './App';
import { merchants, products } from './BuyerApp';
import type { PrototypeTarget } from './prototypeBridge';

type LiveScreen = 'home' | 'discovery' | 'upcoming';

type Props = {
  onDesignSystem: () => void;
  onOpenPrototype: (target: PrototypeTarget) => void;
  onScreenNavigate: (screen: LiveScreen) => void;
  onWorkspaceChange: (workspace: 'user' | 'business') => void;
  initialScreen?: LiveScreen;
};

const upcomingLives = [
  { merchant: 2, time: 'Today · 7:30 PM', title: 'The Sunday dress fitting room', detail: 'Preview the new weekend collection' },
  { merchant: 0, time: 'Tomorrow · 12:00 PM', title: 'Linen, in a new light', detail: 'A first look at the new linen collection' },
];

const merchantPhotos = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=120&q=80',
];

const liveDetails: Record<number, { viewers: string; title: string; note: string }> = {
  0: { viewers: '1.2k', title: 'The linen edit, live from Makati', note: 'Fit notes, fabric close-ups & styling' },
  1: { viewers: '516', title: 'Everyday essentials, live from Manila', note: 'The pieces you reach for, styled three ways' },
  2: { viewers: '864', title: 'Sunday dressing, together', note: 'New-season dresses from Cebu' },
};

const categories = ['All live', 'Linen', 'Dresses', 'Essentials', 'Co-ords'];

function Avatar({ merchant, size = 'h-11 w-11' }: { merchant: number; size?: string }) {
  return <Photo src={merchantPhotos[merchant % merchantPhotos.length]} alt={`${merchants[merchant].name} profile`} className={`${size} shrink-0 rounded-full object-cover ring-2 ring-white`}/>;
}

function StreamCard({ productId, onJoin, onMerchant }: { productId: number; onJoin: () => void; onMerchant: () => void }) {
  const product = products[productId];
  const merchant = merchants[product.merchant];
  const details = liveDetails[productId] ?? { viewers: '642', title: `${merchant.name} is styling live`, note: 'See the latest pieces up close' };
  return <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
    <button onClick={onJoin} className="group relative block w-full overflow-hidden text-left focus-visible:ring-2 focus-visible:ring-purple-600">
      <Photo src={product.photo} alt={`${merchant.name} live clothing preview featuring ${product.name}`} className="h-[300px] w-full transition-transform duration-500 group-hover:scale-[1.03] sm:h-[340px]"/>
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20"/>
      <div className="absolute left-4 right-4 top-4 flex items-center justify-between"><LiveIndicator/><span className="rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">{details.viewers} watching</span></div>
      <div className="absolute bottom-4 left-4 right-4 text-white"><p className="font-serif text-2xl leading-tight">{details.title}</p><p className="mt-1 text-sm text-white/85">{details.note}</p></div>
    </button>
    <div className="p-4">
      <div className="flex items-center gap-3">
        <button onClick={onMerchant} aria-label={`Visit ${merchant.name} storefront`} className="rounded-full focus-visible:ring-2 focus-visible:ring-purple-600"><Avatar merchant={product.merchant}/></button>
        <button onClick={onMerchant} className="min-w-0 flex-1 text-left focus-visible:underline"><span className="block truncate text-sm font-semibold">{merchant.name}</span><span className="mt-0.5 block text-xs text-muted">{product.category} · {merchant.location}</span></button>
        {merchant.tier !== 'Standard' && <MembershipBadge tier={merchant.tier}/>}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
        <div className="min-w-0"><p className="truncate text-xs text-muted">Featured piece</p><p className="mt-1 truncate text-sm font-medium">{product.name}</p><p className="mt-1 text-sm font-semibold">₱{product.price.toLocaleString('en-PH')}</p></div>
        <Button onClick={onJoin}>Join live <Icon name="arrow" className="h-4 w-4"/></Button>
      </div>
    </div>
  </article>;
}

function SectionHeading({ eyebrow, title, action, onAction }: { eyebrow?: string; title: string; action?: string; onAction?: () => void }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div>{eyebrow && <p className="mb-1.5 text-xs font-medium uppercase tracking-[0.16em] text-purple-900">{eyebrow}</p>}<h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2></div>
    {action && onAction && <button onClick={onAction} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-purple-900 hover:underline">{action}<Icon name="arrow" className="h-4 w-4"/></button>}
  </div>;
}

function UpcomingCard({ item, reminders, followed, onReminder, onFollow, onMerchant }: {
  item: typeof upcomingLives[number];
  reminders: number[];
  followed: number[];
  onReminder: () => void;
  onFollow: () => void;
  onMerchant: () => void;
}) {
  const merchant = merchants[item.merchant];
  return <article className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4">
    <button onClick={onMerchant} aria-label={`Visit ${merchant.name} storefront`} className="rounded-full focus-visible:ring-2 focus-visible:ring-purple-600"><Avatar merchant={item.merchant} size="h-14 w-14"/></button>
    <div className="min-w-0 flex-1"><p className="text-xs font-medium text-purple-900">{item.time}</p><h3 className="mt-1 truncate text-sm font-semibold">{item.title}</h3><p className="mt-1 text-xs text-muted">{item.detail} · {merchant.name}</p><button onClick={onFollow} aria-pressed={followed.includes(item.merchant)} className="mt-2 min-h-9 text-xs font-medium text-purple-900 underline underline-offset-2">{followed.includes(item.merchant) ? 'Following' : 'Follow merchant'}</button></div>
    <button onClick={onReminder} aria-pressed={reminders.includes(item.merchant)} className={`min-h-11 shrink-0 rounded-lg px-3 text-xs font-medium ${reminders.includes(item.merchant) ? 'bg-lilac text-ink' : 'border border-line hover:bg-canvas'}`}>{reminders.includes(item.merchant) ? 'Reminder set' : 'Remind me'}</button>
  </article>;
}

export default function LiveSelling({ onDesignSystem, onOpenPrototype, onScreenNavigate, onWorkspaceChange, initialScreen = 'home' }: Props) {
  const [screen, setScreen] = useState<LiveScreen>(initialScreen);
  const [category, setCategory] = useState('All live');
  const [query, setQuery] = useState('');
  const [reminders, setReminders] = useState<number[]>([]);
  const [followed, setFollowed] = useState<number[]>([]);
  const activeProducts = useMemo(() => products.filter(product => product.live || product.merchant === 1), []);
  const filteredProducts = activeProducts.filter(product => {
    const merchant = merchants[product.merchant];
    const matchesCategory = category === 'All live' || product.category === category;
    const matchesSearch = `${product.name} ${merchant.name} ${product.category}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });

  function openLive(productId: number) {
    onOpenPrototype({ app: 'live', merchant: products[productId].merchant, role: 'Buyer' });
  }
  function openMerchant(merchantId: number) {
    onOpenPrototype({ app: 'buyer', screen: 'Merchant', merchant: merchantId });
  }
  function openMarket(screenName = 'Shop') {
    onOpenPrototype({ app: 'market', screen: screenName });
  }
  function showScreen(next: LiveScreen) {
    setScreen(next);
    onScreenNavigate(next);
  }
  function toggleId(ids: number[], id: number, setIds: (value: number[]) => void) {
    setIds(ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
  }

  const navigation = [
    { label: 'Live', icon: 'live' as const, action: () => showScreen('home') },
    { label: 'Upcoming', icon: 'play' as const, action: () => showScreen('upcoming') },
    { label: 'Shop', icon: 'bag' as const, action: () => openMarket() },
    { label: 'My Orders', icon: 'check' as const, action: () => openMarket('Orders') },
    { label: 'Profile', icon: 'user' as const, action: () => onOpenPrototype({ app: 'buyer', screen: 'Profile', merchant: 1 }) },
  ];

  return <div className="min-h-dvh bg-canvas font-sans text-ink">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-white px-5 py-7 lg:flex">
      <button onClick={() => showScreen('home')} className="flex min-h-12 items-center gap-2 text-left text-3xl font-semibold tracking-tighter" aria-label="thread Live homepage">thread<span className="text-purple-700">.</span></button>
      <p className="mb-8 pl-1 text-xs text-muted">The fashion, live.</p>
      <div className="mb-6"><WorkspaceSwitcher active="user" onSelect={onWorkspaceChange}/></div>
      <nav aria-label="Primary navigation" className="space-y-1">
        {navigation.map(item => {
          const active = item.label === 'Live' ? screen !== 'upcoming' : item.label === 'Upcoming' && screen === 'upcoming';
          return <button key={item.label} onClick={item.action} aria-current={active ? 'page' : undefined} className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-4 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-purple-600 ${active ? 'bg-lilac-soft font-semibold text-purple-900' : 'text-muted hover:bg-canvas hover:text-ink'}`}><Icon name={item.icon} className="h-5 w-5"/>{item.label}</button>;
        })}
      </nav>
      <div className="mt-8 rounded-2xl bg-lilac-soft p-4">
        <p className="text-xs font-medium uppercase tracking-widest text-purple-900">ON AIR NOW</p>
        <p className="mt-2 font-serif text-xl">Your front row<br/>to local fashion.</p>
        <p className="mt-2 text-xs leading-5 text-muted">Meet the makers and shop pieces as they’re styled.</p>
      </div>
      <div className="mt-auto border-t border-line pt-5">
        <button onClick={onDesignSystem} className="min-h-11 text-xs text-muted underline underline-offset-4">01 - Design System</button>
        <p className="mt-1 text-xs text-muted">02 - Live Selling Homepage</p>
      </div>
    </aside>

    <div className="lg:pl-60">
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 px-4 backdrop-blur md:px-8">
        <div className="mx-auto flex min-h-16 max-w-[1440px] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2 text-xs text-muted sm:text-sm"><span className="hidden sm:inline">thread.</span><span className="hidden text-line sm:inline">/</span><span className="truncate text-ink">02 - Live Selling Homepage</span></div>
          <label className="flex min-h-11 min-w-0 max-w-lg flex-1 items-center gap-2 rounded-full border border-line bg-canvas px-3 sm:px-4"><Icon name="search" className="h-4 w-4 text-muted"/><input aria-label="Search live clothing and merchants" value={query} onChange={event => { setQuery(event.target.value); if (event.target.value && screen !== 'discovery') showScreen('discovery'); }} placeholder="Search live fashion, pieces, or labels" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"/></label>
          <button onClick={() => onOpenPrototype({ app: 'buyer', screen: 'Notifications', merchant: 1 })} aria-label="Open buyer notifications" className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-canvas focus-visible:ring-2 focus-visible:ring-purple-600"><Icon name="chat"/><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-live ring-2 ring-white"/></button>
        </div>
        <div className="mx-auto max-w-[1440px] pb-2 lg:hidden"><WorkspaceSwitcher active="user" onSelect={onWorkspaceChange}/></div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8">
        {screen === 'home' ? <>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div><p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-purple-900">LIVE FASHION · PHILIPPINES</p><h1 className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">Style happens<br className="sm:hidden"/> live.</h1><p className="mt-3 max-w-lg text-sm leading-6 text-muted">Discover the clothing labels on air right now. See every detail, meet the makers, shop as they style.</p></div>
            <button onClick={() => showScreen('discovery')} className="hidden min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-medium hover:bg-lilac-soft sm:inline-flex"><span className="h-2 w-2 rounded-full bg-live"/> {activeProducts.length} live now <Icon name="arrow" className="h-4 w-4"/></button>
          </div>

          <section aria-label="Featured live clothing stream" className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
            {activeProducts[0] && <article className="relative min-h-[420px] overflow-hidden rounded-2xl bg-ink text-white sm:min-h-[490px]">
              <Photo src={activeProducts[0].photo} alt={`Live preview from ${merchants[activeProducts[0].merchant].name}`} className="absolute inset-0 h-full w-full object-center"/>
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent"/>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"/>
              <div className="absolute left-5 right-5 top-5 flex items-center justify-between sm:left-7 sm:right-7 sm:top-7"><LiveIndicator/><span className="rounded-full bg-black/45 px-3 py-1.5 text-xs text-white backdrop-blur">{liveDetails[activeProducts[0].id]?.viewers ?? '1.2k'} watching</span></div>
              <div className="absolute bottom-5 left-5 right-5 max-w-xl sm:bottom-8 sm:left-8">
                <div className="mb-4 flex items-center gap-3"><Avatar merchant={activeProducts[0].merchant} size="h-12 w-12"/><div><button onClick={() => openMerchant(activeProducts[0].merchant)} className="text-sm font-semibold text-white underline-offset-4 hover:underline">{merchants[activeProducts[0].merchant].name}</button><p className="mt-0.5 text-xs text-white/75">{merchants[activeProducts[0].merchant].location} · {activeProducts[0].category}</p></div><MembershipBadge tier={merchants[activeProducts[0].merchant].tier}/></div>
                <p className="font-serif text-3xl leading-tight sm:text-4xl">{liveDetails[activeProducts[0].id]?.title}</p><p className="mt-2 max-w-md text-sm leading-6 text-white/85">{liveDetails[activeProducts[0].id]?.note}. Get a closer look at the fabric, fit, and little details.</p>
                <div className="mt-5 flex flex-wrap items-center gap-3"><Button onClick={() => openLive(activeProducts[0].id)}>Join the live <Icon name="arrow" className="h-4 w-4"/></Button><button onClick={() => onOpenPrototype({ app: 'market', screen: 'Storefront', merchant: activeProducts[0].merchant })} className="min-h-11 rounded-lg border border-white/60 px-4 text-sm font-medium text-white transition-colors hover:bg-white/15">Shop the look · ₱{activeProducts[0].price.toLocaleString('en-PH')}</button></div>
              </div>
            </article>}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between"><div><p className="text-xs font-medium uppercase tracking-widest text-muted">RIGHT NOW</p><h2 className="mt-1 text-lg font-semibold">More studios are live</h2></div><button onClick={() => showScreen('discovery')} className="grid h-11 w-11 place-items-center rounded-full hover:bg-lilac-soft" aria-label="Browse all active livestreams"><Icon name="arrow"/></button></div>
              {activeProducts.slice(1).map(product => {
                const merchant = merchants[product.merchant];
                return <button key={product.id} onClick={() => openLive(product.id)} className="group flex min-h-[180px] flex-1 overflow-hidden rounded-2xl border border-line bg-white text-left transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-purple-600">
                  <div className="relative w-[42%] min-w-[120px]"><Photo src={product.photo} alt={`${merchant.name} live clothing preview`} className="h-full min-h-[180px] w-full"/><span className="absolute left-3 top-3"><LiveIndicator/></span></div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5"><div><div className="flex items-center gap-2"><Avatar merchant={product.merchant} size="h-9 w-9"/><span className="truncate text-sm font-semibold">{merchant.name}</span></div><p className="mt-4 font-serif text-xl leading-snug">{liveDetails[product.id]?.title}</p><p className="mt-1 text-xs text-muted">{liveDetails[product.id]?.viewers} watching · {product.category}</p></div><p className="mt-3 text-sm font-semibold">Shop from ₱{product.price.toLocaleString('en-PH')} <span className="text-purple-900">→</span></p></div>
                </button>;
              })}
              <button onClick={() => showScreen('discovery')} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-dashed border-line text-sm font-medium text-purple-900 hover:bg-lilac-soft">Explore all live clothing <Icon name="arrow" className="h-4 w-4"/></button>
            </div>
          </section>

          <section className="mt-10">
            <SectionHeading eyebrow="Find your fit" title="Browse live by category"/>
            <div className="flex gap-2 overflow-x-auto pb-2">{categories.slice(1).map((item, index) => {
              const categoryImages = [products[0].photo, products[2].photo, products[1].photo, products[3].photo];
              return <button key={item} onClick={() => { setCategory(item); showScreen('discovery'); }} className="group relative h-28 min-w-32 flex-1 overflow-hidden rounded-xl bg-ink text-left focus-visible:ring-2 focus-visible:ring-purple-600 sm:h-32 sm:min-w-0">
                <Photo src={categoryImages[index]} alt={`${item} clothing`} className="absolute inset-0 h-full w-full opacity-75 transition-transform group-hover:scale-105"/>
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"/><span className="absolute bottom-3 left-3 text-sm font-medium text-white">{item}</span>
              </button>;
            })}</div>
          </section>

          <section className="mt-10">
            <SectionHeading eyebrow="Labels to know" title="Featured live merchants" action="Meet them all" onAction={() => showScreen('discovery')}/>
            <div className="grid gap-3 sm:grid-cols-3">
              {merchants.map((merchant, id) => <article key={merchant.handle} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
                <button onClick={() => openMerchant(id)} aria-label={`Visit ${merchant.name} storefront`} className="rounded-full focus-visible:ring-2 focus-visible:ring-purple-600"><Avatar merchant={id} size="h-12 w-12"/></button>
                <button onClick={() => openMerchant(id)} className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-semibold">{merchant.name}</span><span className="mt-1 block truncate text-xs text-muted">{id === 1 ? 'Our own clothing line' : merchant.location}</span></button>
                <div className="flex flex-col items-end gap-2">{merchant.tier !== 'Standard' && <MembershipBadge tier={merchant.tier}/>}<button onClick={() => toggleId(followed, id, setFollowed)} aria-pressed={followed.includes(id)} className="min-h-9 rounded-full border border-line px-3 text-xs font-medium hover:bg-canvas">{followed.includes(id) ? 'Following' : 'Follow'}</button></div>
              </article>)}
            </div>
          </section>

          <section id="upcoming-lives" className="mt-10 scroll-mt-24">
            <SectionHeading eyebrow="Save a seat" title="Coming up next" action="View schedule" onAction={() => showScreen('upcoming')}/>
            <div className="grid gap-3 md:grid-cols-2">
              {upcomingLives.map(item => <UpcomingCard key={item.merchant} item={item} reminders={reminders} followed={followed} onReminder={() => toggleId(reminders, item.merchant, setReminders)} onFollow={() => toggleId(followed, item.merchant, setFollowed)} onMerchant={() => openMerchant(item.merchant)}/>)}
            </div>
          </section>

          <section className="mt-10 rounded-2xl bg-ink p-6 text-white sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
            <div><p className="text-xs font-medium uppercase tracking-widest text-lilac">THE LIVE EDIT</p><h2 className="mt-2 font-serif text-3xl">Pieces with a point of view.</h2><p className="mt-2 max-w-lg text-sm leading-6 text-white/70">A considered collection from independent Philippine fashion labels, introduced live by the people who make them.</p></div>
            <Button variant="secondary" onClick={() => openMarket('Categories')} >Explore the clothing edit <Icon name="arrow" className="h-4 w-4"/></Button>
          </section>
          <button onClick={onDesignSystem} className="mt-8 min-h-11 text-xs text-muted underline underline-offset-4">01 - Design System</button>
        </> : screen === 'discovery' ? <>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div><button onClick={() => showScreen('home')} className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink"><span aria-hidden="true">←</span> Back to Live</button><p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-purple-900">ACTIVE FASHION LIVESTREAMS</p><h1 className="font-serif text-4xl leading-tight sm:text-5xl">Find your front row.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted">Browse clothing studios on air now. Join a live fitting, meet local labels, and shop the featured piece.</p></div>
            <p className="flex items-center gap-2 text-sm text-muted"><span className="h-2 w-2 rounded-full bg-live"/>{filteredProducts.length} active {filteredProducts.length === 1 ? 'livestream' : 'livestreams'}</p>
          </div>
          <div className="mb-6 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter livestreams by clothing category">
            {categories.map(item => <button key={item} onClick={() => setCategory(item)} aria-pressed={category === item} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-purple-600 ${category === item ? 'bg-ink text-white' : 'border border-line bg-white text-muted hover:bg-lilac-soft'}`}>{item}</button>)}
          </div>
          {filteredProducts.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map(product => <StreamCard key={product.id} productId={product.id} onJoin={() => openLive(product.id)} onMerchant={() => openMerchant(product.merchant)}/>)}
          </div> : <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center"><Icon name="search" className="mx-auto h-8 w-8 text-muted"/><h2 className="mt-4 text-lg font-semibold">No live clothing matches yet</h2><p className="mt-2 text-sm text-muted">Try another search or browse all active streams.</p><Button variant="outline" onClick={() => { setCategory('All live'); setQuery(''); }}>Clear filters</Button></div>}
          <section className="mt-10 rounded-2xl bg-lilac-soft p-5 sm:flex sm:items-center sm:justify-between sm:gap-5 sm:p-7">
            <div><p className="text-xs font-medium uppercase tracking-widest text-purple-900">VIP LIVE PREMIERE</p><h2 className="mt-2 font-serif text-2xl">thread. originals · The everyday edit</h2><p className="mt-2 text-sm text-muted">A first look at our own clothing line, hosted by the makers.</p></div>
            <div className="mt-4 flex items-center gap-3 sm:mt-0"><MembershipBadge tier="VIP"/><button onClick={() => openMerchant(1)} className="min-h-11 text-sm font-medium text-purple-900 underline underline-offset-4">Visit the label</button></div>
          </section>
        </> : <>
          <div className="mb-7">
            <button onClick={() => showScreen('home')} className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink"><span aria-hidden="true">←</span> Back to Live</button>
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-purple-900">PLAN YOUR NEXT LIVE SHOP</p>
            <h1 className="font-serif text-4xl leading-tight sm:text-5xl">Upcoming livestreams.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted">See what local clothing labels are showing next. Follow a merchant or set a reminder for the collection preview.</p>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {upcomingLives.map(item => <UpcomingCard key={item.merchant} item={item} reminders={reminders} followed={followed} onReminder={() => toggleId(reminders, item.merchant, setReminders)} onFollow={() => toggleId(followed, item.merchant, setFollowed)} onMerchant={() => openMerchant(item.merchant)}/>)}
          </div>
        </>}
      </main>
      <nav aria-label="Mobile primary navigation" className="fixed inset-x-0 bottom-0 z-30 flex h-[68px] items-center justify-around border-t border-line bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {navigation.map(item => {
        const active = item.label === 'Live' ? screen !== 'upcoming' : item.label === 'Upcoming' && screen === 'upcoming';
        return <button key={item.label} onClick={item.action} aria-current={active ? 'page' : undefined} className={`flex min-h-12 min-w-12 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[10px] focus-visible:ring-2 focus-visible:ring-purple-600 ${active ? 'font-semibold text-purple-900' : 'text-muted'}`}><Icon name={item.icon} className="h-5 w-5"/>{item.label}</button>;
      })}
      </nav>
    </div>
  </div>;
}
