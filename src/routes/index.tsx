import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDownRight, ArrowRight, MapPin, Menu as MenuIcon, Send, UtensilsCrossed, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { contactFormSchema } from "@/lib/contact";
import { submitContactForm } from "@/lib/contact.functions";

type GalleryImage = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

type FieldName = "name" | "email" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;

const navigation = [
  { href: "#about", label: "Our story" },
  { href: "#menu", label: "Menu" },
  { href: "#gallery", label: "Gallery" },
  { href: "#contact", label: "Contact" },
];

const foodGallery: GalleryImage[] = [
  {
    src: "/images/ntle-seafood.jpg",
    alt: "A close-up of seasoned seafood with shrimp and vegetables.",
    caption: "A closer look at the seafood photo",
    width: 688,
    height: 919,
  },
  {
    src: "/images/ntle-potatoes.jpg",
    alt: "Potatoes and green vegetables in a creamy-looking sauce.",
    caption: "Potatoes and green vegetables",
    width: 672,
    height: 755,
  },
  {
    src: "/images/ntle-seafood-bag.jpg",
    alt: "A seafood boil bag with shrimp, corn and sausage.",
    caption: "Seafood boil with shrimp, corn and sausage",
    width: 609,
    height: 1167,
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PHENOM HOLDINGS NTLE T FOODS | Good Food, Great Taste" },
      {
        name: "description",
        content:
          "Discover PHENOM HOLDINGS NTLE T FOODS: good food, great taste, and a welcoming local food experience. Browse real food photos and send an enquiry.",
      },
      {
        property: "og:title",
        content: "PHENOM HOLDINGS NTLE T FOODS | Good Food, Great Taste",
      },
      {
        property: "og:description",
        content:
          "Explore NTLE T Seafood Boil platters, extras and real food photos. Find NTLE T FOODS in Vosloorus.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedImage, setExpandedImage] = useState<GalleryImage | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const sendEnquiry = useServerFn(submitContactForm);
  const submitMutation = useMutation({ mutationFn: sendEnquiry });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const result = contactFormSchema.safeParse({
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      message: String(formData.get("message") ?? ""),
      trap: String(formData.get("website") ?? ""),
    });

    setFieldErrors({});
    setFormError(null);
    setIsSubmitted(false);

    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (
          (field === "name" || field === "email" || field === "message") &&
          !nextErrors[field]
        ) {
          nextErrors[field] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      const response = await submitMutation.mutateAsync({ data: result.data });
      if (!response.ok) {
        setFormError("We couldn't save your enquiry just now. Please try again.");
        return;
      }
      formElement.reset();
      setIsSubmitted(true);
    } catch {
      setFormError("Something went wrong while sending. Please try again.");
    }
  }

  return (
    <div id="top" className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header className="relative z-30 border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8 lg:px-12">
          <a
            href="#top"
            aria-label="PHENOM HOLDINGS NTLE T FOODS home"
            className="flex shrink-0 items-center gap-3"
            onClick={() => setMenuOpen(false)}
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-primary font-display text-2xl font-semibold text-primary-foreground">
              P
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-xl font-semibold tracking-wide text-foreground">
                PHENOM
              </span>
              <span className="mt-1 text-[0.62rem] font-bold tracking-[0.2em] text-muted-foreground">
                NTLE T FOODS
              </span>
            </span>
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-semibold text-foreground/80 transition-colors hover:text-primary"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <a
            href="#contact"
            className="hidden items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            Send an enquiry <ArrowRight aria-hidden="true" className="size-4" />
          </a>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted lg:hidden"
          >
            {menuOpen ? <X aria-hidden="true" /> : <MenuIcon aria-hidden="true" />}
          </button>
        </div>

        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="absolute inset-x-0 top-full border-b border-border bg-background px-5 py-5 shadow-lg lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-3 font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="main-content">
        <section className="bg-secondary text-secondary-foreground">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.03fr_0.97fr] lg:gap-16 lg:px-12 lg:py-20">
            <div className="max-w-2xl">
              <p className="mb-6 inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-accent sm:text-sm">
                <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
                PHENOM HOLDINGS · NTLE T FOODS
              </p>
              <h1 className="display-type text-5xl leading-[0.99] sm:text-6xl md:text-7xl xl:text-8xl">
                GOOD FOOD.
                <br />
                GREAT TASTE.
                <br />
                <span className="text-accent">PHENOM QUALITY.</span>
              </h1>
              <p className="mt-7 max-w-xl text-base leading-7 text-secondary-foreground/75 sm:text-lg sm:leading-8">
                Discover delicious food, freshly prepared and served with passion. Welcome to
                Phenom Holdings NTLE T Foods, where great taste meets quality and convenience.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#menu"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground transition-transform hover:-translate-y-0.5"
                >
                  Explore our menu <ArrowRight aria-hidden="true" className="size-4" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-secondary-foreground/30 px-6 py-3 font-bold text-secondary-foreground transition-colors hover:bg-secondary-foreground/10"
                >
                  Contact us <ArrowDownRight aria-hidden="true" className="size-4" />
                </a>
              </div>
              <div className="mt-10 flex items-center gap-3 border-t border-secondary-foreground/15 pt-5 text-xs font-medium tracking-wide text-secondary-foreground/60 sm:text-sm">
                <UtensilsCrossed aria-hidden="true" className="size-4 text-accent" />
                A local food business built around flavour and a warm welcome
              </div>
            </div>

            <div className="hero-photo-frame mx-auto w-full max-w-[34rem] lg:rotate-[1.5deg]">
              <img
                src="/images/ntle-seafood.jpg"
                alt="A close-up of seasoned seafood and vegetables from NTLE T Foods."
                width={688}
                height={919}
                fetchPriority="high"
                className="aspect-[4/4.5] size-full object-cover object-center sm:aspect-[4/4.2] lg:aspect-[4/4.6]"
              />
              <div className="absolute inset-x-4 bottom-4 z-10 flex items-end justify-between gap-4 rounded-xl border border-secondary-foreground/15 bg-secondary/90 p-4 text-secondary-foreground backdrop-blur-sm sm:inset-x-5 sm:bottom-5 sm:p-5">
                <div>
                  <p className="text-[0.62rem] font-bold tracking-[0.2em] text-accent">
                    THE PHENOM FEEL
                  </p>
                  <p className="mt-1 font-display text-2xl font-medium uppercase sm:text-3xl">
                    Good food. Great taste.
                  </p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <ArrowDownRight aria-hidden="true" className="size-5" />
                </span>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="scroll-mt-24 bg-background">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[1fr_0.8fr] lg:gap-20 lg:px-12 lg:py-28">
            <div className="max-w-2xl">
              <p className="eyebrow">A little about us</p>
              <h2 className="display-type mt-5 text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
                A LITTLE FLAVOUR.
                <br />
                <span className="text-primary">A LOT OF HEART.</span>
              </h2>
              <p className="mt-6 text-base leading-8 text-muted-foreground sm:text-lg">
                At PHENOM HOLDINGS NTLE T FOODS, we believe good food should feel like a bright
                spot in your day. We’re a local fast-food business committed to enjoyable food,
                quality service and a welcoming experience.
              </p>
              <p className="mt-4 text-base leading-8 text-muted-foreground sm:text-lg">
                Take a look at the real food photos, explore the menu section, or send us a note
                if you have a question.
              </p>
              <a
                href="#gallery"
                className="mt-7 inline-flex items-center gap-2 font-bold text-primary transition-colors hover:text-foreground"
              >
                See the food <ArrowRight aria-hidden="true" className="size-4" />
              </a>
            </div>

            <div className="relative mx-auto w-full max-w-[25rem]">
              <div className="absolute -bottom-4 -left-4 -right-4 -top-4 rounded-[1.5rem] border border-primary/30" />
              <img
                src="/images/ntle-chef.jpg"
                alt="A chef wearing the NTLE T Foods uniform."
                width={739}
                height={871}
                loading="lazy"
                className="relative aspect-[4/4.7] w-full rounded-[1.25rem] object-cover object-top"
              />
              <div className="absolute bottom-4 left-4 rounded-lg bg-background/95 px-4 py-3 shadow-md">
                <p className="font-display text-xl font-semibold uppercase">NTLE T Foods</p>
                <p className="text-xs font-medium text-muted-foreground">Good taste, with purpose</p>
              </div>
            </div>
          </div>
        </section>

        <section id="menu" className="scroll-mt-24 border-y border-border bg-card">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16 lg:px-12 lg:py-28">
            <div>
              <p className="eyebrow">From our kitchen</p>
              <h2 className="display-type mt-5 text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
                YOUR NEXT
                <br />
                <span className="text-primary">GOOD MEAL</span>
                <br />
                STARTS HERE.
              </h2>
              <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
                Explore the NTLE T Seafood Boil platters, made for one or two, with extras to make
                your meal bigger. Choose your preferred heat level: hot or mild.
              </p>
              <a
                href="#contact"
                className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-secondary px-6 py-3 font-bold text-secondary-foreground transition-transform hover:-translate-y-0.5"
              >
                Ask about the menu <ArrowRight aria-hidden="true" className="size-4" />
              </a>

            </div>

            <div className="mt-8 space-y-5">
              <article className="rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold tracking-[0.18em] text-primary">NTLE T SEAFOOD BOIL</p>
                    <h3 className="mt-2 font-display text-3xl uppercase">Platter for 1</h3>
                  </div>
                  <p className="font-display text-3xl font-semibold text-primary">R380</p>
                </div>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">4 prawns · 4 mussels · 4 sweetcorn · 2 eggs · baby potatoes · sweet potato · sausage slices · 2x crumbed calamari · shrimp · 2x Mini East Coast soles · mix tubes · Cajun sauce.</p>
              </article>
              <article className="rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold tracking-[0.18em] text-primary">NTLE T SEAFOOD BOIL</p>
                    <h3 className="mt-2 font-display text-3xl uppercase">Platter for 2</h3>
                  </div>
                  <p className="font-display text-3xl font-semibold text-primary">R690</p>
                </div>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">8 prawns · 8 mussels · 8 sweetcorns · 4 eggs · baby potatoes · sweet potato · sausage slices · 4x calamari · shrimp · 4x Mini East Coast soles · mix tubes · Cajun sauce.</p>
              </article>
              <article className="rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-7">
                <h3 className="font-display text-2xl uppercase">Extras</h3>
                <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
                  {[["Prawns","R25"],["Mussels","R25"],["Coast soles","R25"],["Eggs","R8"],["Sweet corn","R10"],["Hot noodles","R30"]].map(([name,price]) => (
                    <div key={name} className="flex items-center justify-between gap-2 border-b border-border pb-2"><span className="text-muted-foreground">{name}</span><strong>{price}</strong></div>
                  ))}
                </div>
              </article>
              <div className="rounded-xl bg-secondary p-5 text-secondary-foreground">
                <h3 className="font-display text-xl uppercase text-accent">Please note</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-secondary-foreground/80">
                  <li>Choose hot or mild.</li><li>No cash accepted.</li><li>Pre-order 5 hours before collection.</li><li>Platter for 1 serves one person; platter for 2 serves two people.</li><li>Extras are available if you would like to add more.</li>
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              <button
                type="button"
                onClick={() => setExpandedImage(foodGallery[1] ?? null)}
                className="food-card group relative col-span-2 overflow-hidden rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:col-span-1 sm:mt-12"
                aria-label="Expand photo: potatoes and green vegetables"
              >
                <img
                  src="/images/ntle-potatoes.jpg"
                  alt="Potatoes and green vegetables in a creamy-looking sauce."
                  width={672}
                  height={755}
                  loading="lazy"
                  className="food-card-image aspect-[1.08/1] w-full object-cover"
                />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-secondary/90 to-transparent px-4 pb-4 pt-12 text-left text-sm font-semibold text-secondary-foreground sm:px-5 sm:pb-5">
                  Click to view the photo
                </span>
              </button>
              <button
                type="button"
                onClick={() => setExpandedImage(foodGallery[2] ?? null)}
                className="food-card group relative col-span-2 overflow-hidden rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:col-span-1 sm:-mt-12"
                aria-label="Expand photo: seafood boil with shrimp, corn and sausage"
              >
                <img
                  src="/images/ntle-seafood-bag.jpg"
                  alt="A seafood boil bag with shrimp, corn and sausage."
                  width={609}
                  height={1167}
                  loading="lazy"
                  className="food-card-image aspect-[1.08/1] w-full object-cover object-center"
                />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-secondary/90 to-transparent px-4 pb-4 pt-12 text-left text-sm font-semibold text-secondary-foreground sm:px-5 sm:pb-5">
                  Click to view the photo
                </span>
              </button>
            </div>
          </div>
        </section>

        <section className="bg-secondary text-secondary-foreground">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
            <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-end">
              <div>
                <p className="eyebrow !text-accent">The Phenom difference</p>
                <h2 className="display-type mt-4 text-4xl leading-tight sm:text-5xl">
                  GOOD FOOD.
                  <br />
                  GOOD FEELING.
                </h2>
              </div>
              <p className="max-w-2xl text-base leading-8 text-secondary-foreground/75 sm:text-lg">
                Great taste, quality service and a welcoming experience are at the heart of what
                PHENOM HOLDINGS NTLE T FOODS is here to offer.
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                {
                  title: "Flavour first",
                  text: "A food experience centred on great taste and enjoyment.",
                },
                {
                  title: "Quality matters",
                  text: "A commitment to quality service and a warm welcome.",
                },
                {
                  title: "Easy to reach",
                  text: "Send your question through the enquiry form and it will be saved for the team.",
                },
              ].map((item, index) => (
                <article
                  key={item.title}
                  className="rounded-xl border border-secondary-foreground/15 bg-secondary-foreground/[0.04] p-6 sm:p-7"
                >
                  <span className="font-display text-3xl text-accent">0{index + 1}</span>
                  <h3 className="mt-5 font-display text-2xl font-medium uppercase">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-secondary-foreground/70">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="gallery" className="scroll-mt-24 bg-background">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Straight from NTLE T Foods</p>
                <h2 className="display-type mt-5 text-4xl leading-tight sm:text-5xl lg:text-6xl">
                  REAL FOOD.
                  <br className="sm:hidden" /> REAL PHOTOS.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
                A few authentic glimpses from the business. Select a photo to take a closer look.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {foodGallery.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => setExpandedImage(image)}
                  aria-label={`Expand photo: ${image.caption}`}
                  className={`food-card group relative overflow-hidden rounded-2xl bg-muted text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring ${index === 0 ? "sm:row-span-2" : ""}`}
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    loading="lazy"
                    className={`food-card-image w-full object-cover ${index === 0 ? "aspect-[0.88/1] h-full min-h-72 sm:min-h-[35rem]" : "aspect-[1.15/1]"}`}
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-secondary/90 to-transparent px-5 pb-5 pt-16 text-sm font-semibold text-secondary-foreground">
                    {image.caption} <span aria-hidden="true">↗</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-24 border-t border-border bg-muted">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-12 lg:py-28">
            <div>
              <p className="eyebrow">Let’s talk food</p>
              <h2 className="display-type mt-5 text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">READY TO<br/>ORDER?<br/><span className="text-primary">GET IN TOUCH.</span></h2>
              <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">Call or WhatsApp NTLE T FOODS to enquire about the Seafood Boil menu and arrange your collection.</p>
              <a href="tel:+27685910011" className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">Call 068 591 0011</a>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <article className="rounded-2xl border border-border bg-background p-6 shadow-sm">
                <p className="text-xs font-bold tracking-[0.18em] text-primary">PHONE / WHATSAPP</p>
                <h3 className="mt-3 font-display text-2xl">068 591 0011</h3>
                <a className="mt-4 inline-flex font-semibold text-primary underline-offset-4 hover:underline" href="https://wa.me/27685910011" target="_blank" rel="noreferrer">Message on WhatsApp ↗</a>
              </article>
              <article className="rounded-2xl border border-border bg-background p-6 shadow-sm">
                <p className="text-xs font-bold tracking-[0.18em] text-primary">FOLLOW ALONG</p>
                <h3 className="mt-3 font-display text-2xl">TikTok</h3>
                <a className="mt-4 inline-flex font-semibold text-primary underline-offset-4 hover:underline" href="https://www.tiktok.com/@ntlefoodservices" target="_blank" rel="noreferrer">@ntlefoodservices ↗</a>
              </article>
              <article className="rounded-2xl border border-border bg-background p-6 shadow-sm">
                <p className="text-xs font-bold tracking-[0.18em] text-primary">OPENING HOURS</p>
                <h3 className="mt-3 font-display text-2xl">Every day</h3>
                <p className="mt-2 text-sm text-muted-foreground">Monday – Sunday<br/>9:00 AM – 6:00 PM</p>
              </article>
              <article id="location" className="rounded-2xl border border-border bg-background p-6 shadow-sm">
                <p className="text-xs font-bold tracking-[0.18em] text-primary">LOCATION</p>
                <h3 className="mt-3 font-display text-2xl">Vosloorus</h3>
                <p className="mt-2 text-sm text-muted-foreground">Mapogo Mailula Ext 3</p>
                <a className="mt-4 inline-flex font-semibold text-primary underline-offset-4 hover:underline" href="https://www.google.com/maps/search/?api=1&query=Vosloorus%2C%20Mapogo%20Mailula%20Ext%203" target="_blank" rel="noreferrer">Find the area on Google Maps ↗</a>
              </article>
              <div className="rounded-xl bg-secondary p-5 text-secondary-foreground sm:col-span-2">
                <h3 className="font-display text-xl uppercase text-accent">Collection information</h3>
                <p className="mt-2 text-sm leading-7 text-secondary-foreground/80">Pre-order at least 5 hours before collection. No cash accepted. Please contact the business to confirm your order and collection arrangements.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-secondary text-secondary-foreground">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-8 border-b border-secondary-foreground/15 pb-8 md:flex-row md:items-center md:justify-between">
            <a href="#top" className="flex items-center gap-3" aria-label="PHENOM HOLDINGS NTLE T FOODS home">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary font-display text-xl font-semibold text-primary-foreground">
                P
              </span>
              <span>
                <span className="block font-display text-lg font-semibold uppercase">PHENOM HOLDINGS</span>
                <span className="mt-0.5 block text-[0.6rem] font-bold tracking-[0.2em] text-secondary-foreground/60">
                  NTLE T FOODS
                </span>
              </span>
            </a>
            <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-secondary-foreground/75">
              {navigation.map((item) => (
                <a key={item.href} href={item.href} className="transition-colors hover:text-accent">
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
          <div className="flex flex-col gap-2 pt-6 text-xs text-secondary-foreground/55 sm:flex-row sm:items-center sm:justify-between">
            <p>© PHENOM HOLDINGS NTLE T FOODS</p>
            <p>Good food. Great taste. Phenom quality.</p>
          </div>
        </div>
      </footer>

      <Dialog open={expandedImage !== null} onOpenChange={(open) => !open && setExpandedImage(null)}>
        <DialogContent className="max-w-4xl border-0 bg-secondary p-3 text-secondary-foreground sm:p-5">
          <DialogTitle className="sr-only">{expandedImage?.caption ?? "Food photo"}</DialogTitle>
          {expandedImage && (
            <img
              src={expandedImage.src}
              alt={expandedImage.alt}
              width={expandedImage.width}
              height={expandedImage.height}
              className="max-h-[80vh] w-full rounded-lg object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}