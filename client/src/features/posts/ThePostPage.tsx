import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Drawer } from '@/components/ui/Drawer';
import { Picture } from '@/components/ui/Picture';
import { useSiteData } from '@/hooks/useSiteData';
import { formatReadableDate } from '@/lib/formatters';

export function ThePostPage() {
  const { slug: routeSlug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { data } = useSiteData();
  const [category, setCategory] = useState('all');
  const [readProgress, setReadProgress] = useState(0);
  const articleScrollRef = useRef<HTMLDivElement | null>(null);

  const posts = data?.posts || [];
  const activeSlug = routeSlug || searchParams.get('article');
  const activePost = posts.find((p) => p.slug === activeSlug) || null;

  const filtered = useMemo(
    () => (category === 'all' ? posts : posts.filter((p) => p.category === category)),
    [posts, category]
  );

  const relatedPosts = useMemo(
    () => (activePost ? posts.filter((p) => p.id !== activePost.id).slice(0, 2) : []),
    [posts, activePost]
  );

  useEffect(() => {
    setReadProgress(0);
  }, [activePost?.id]);

  function openPost(slug: string) {
    navigate(`/the-post/${slug}`);
  }

  function closePost() {
    if (routeSlug) navigate('/the-post');
    else setSearchParams({});
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold  text-[var(--accent)]">The Post</p>
        <h1 className="font-heading text-4xl font-bold text-ink">
          Field notes on architectural quiet, slow travel, and distributed work.
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'Architecture', 'Field Notes', 'Remote Craft', 'Community'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
              category === cat
                ? 'bg-ink text-white'
                : 'bg-[var(--surface-raised)] border border-line text-ink-700 hover:bg-cream-deep'
            }`}
          >
            {cat === 'all' ? 'All essays' : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {filtered.map((post) => (
          <button
            key={post.id}
            type="button"
            onClick={() => openPost(post.slug)}
            className="text-left group rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col hover:shadow-md transition-[transform,background-color,border-color,color,opacity] cursor-pointer"
          >
            <div className="aspect-[4/3] overflow-hidden bg-cream-deep w-full">
              <Picture
                src={post.image}
                alt={post.title}
                caption={post.category}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-ink-500">
                  <span className="font-semibold text-[#006E6E]">{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readMinutes} min read</span>
                </div>
                <h2 className="font-heading text-xl font-bold text-ink leading-snug group-hover:text-[var(--accent)] transition-colors">
                  {post.title}
                </h2>
                <p className="text-xs text-ink-700 leading-relaxed">{post.excerpt}</p>
              </div>
              <p className="text-xs text-ink-500 pt-3 border-t border-line w-full">
                {post.authorName} · {formatReadableDate(post.publishedDate)}
              </p>
            </div>
          </button>
        ))}
      </div>

      <Drawer
        open={Boolean(activePost)}
        onClose={closePost}
        title={activePost?.title || ''}
        subtitle={
          activePost
            ? `${activePost.authorName} · ${activePost.authorRole} · ${formatReadableDate(activePost.publishedDate)}`
            : undefined
        }
      >
        {activePost && (
          <div className="space-y-5">
            {/* Reading Progress Bar */}
            <div className="sticky top-0 z-10 -mx-6 -mt-6 px-6 pt-2 pb-2 bg-cream/95 backdrop-blur-xs">
              <div className="h-1.5 w-full rounded-full bg-line overflow-hidden">
                <div
                  className="h-full bg-papaya transition-[transform,background-color,border-color,color,opacity] duration-150"
                  style={{ width: `${Math.max(12, readProgress)}%` }}
                />
              </div>
            </div>

            <div
              ref={articleScrollRef}
              onScroll={(e) => {
                const el = e.currentTarget;
                const max = el.scrollHeight - el.clientHeight;
                if (max > 0) setReadProgress(Math.round((el.scrollTop / max) * 100));
              }}
              className="space-y-5 max-h-[68vh] overflow-y-auto pr-1"
            >
              <div className="aspect-[16/10] rounded-2xl overflow-hidden">
                <Picture
                  src={activePost.image}
                  alt={activePost.title}
                  caption={activePost.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-4 text-sm text-ink leading-relaxed whitespace-pre-line">
                {activePost.body}
              </div>

              {relatedPosts.length > 0 && (
                <div className="pt-5 border-t border-line space-y-3">
                  <p className="text-xs font-semibold  text-ink-500">
                    Read next
                  </p>
                  <div className="space-y-2">
                    {relatedPosts.map((rp) => (
                      <button
                        key={rp.id}
                        type="button"
                        onClick={() => openPost(rp.slug)}
                        className="w-full rounded-2xl border border-line bg-[var(--surface-raised)] p-3.5 text-left hover:border-papaya transition-colors cursor-pointer"
                      >
                        <p className="text-[11px] font-semibold text-[#006E6E]">{rp.category}</p>
                        <p className="font-heading text-sm font-bold text-ink mt-0.5">
                          {rp.title}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
