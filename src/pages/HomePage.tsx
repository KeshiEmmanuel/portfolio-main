import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { products } from "../data/products";
import "./homepage.css";

const allProductUIs = products.flatMap((product) =>
  product.screens.map((screen) => ({ ...screen, productSlug: product.slug })),
);

type ProductUI = (typeof allProductUIs)[number];

const productUIBySource = new Map(allProductUIs.map((ui) => [ui.src, ui]));
const portfolioUISourceOrder = [
  "/arlo-booking.png",
  "/arlo-calendar.png",
  "/arlo-sidebar.png",
  "/arlo-contact-details.png",
  "/ai-tool-menu.png",
  "/ai-composer.png",
  "/inline-editor.png",
  "/ai-writing-assistant.png",
  "/mailbox-connect.png",
  "/exeat-request.png",
] as const;
const productUIs = portfolioUISourceOrder.map(
  (src) => productUIBySource.get(src)!,
) as ProductUI[];

const ProductUIImage = ({ ui }: { ui: ProductUI }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <Link
      className="portfolio-ui-link"
      to={
        ui.productSlug === "writing-assistant"
          ? "/writing-assistant"
          : `/products/${ui.productSlug}`
      }
      aria-label={`View ${products.find((product) => product.slug === ui.productSlug)?.name} product details`}
    >
      <motion.img
        className={ui.className}
        src={ui.src}
        alt={ui.alt}
        initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.15, margin: "0px 0px -80px 0px" }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.7,
          ease: "easeOut",
        }}
      />
    </Link>
  );
};

const HomePage = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <main className="portfolio-page">
      <div className="portfolio-canvas">
        <motion.header
          className="portfolio-intro"
          initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.25,
            ease: "easeOut",
          }}
        >
          <h1>Your Full-Cycle Product Partner</h1>
          <p>
            I&apos;m keshi, i design, explore, iterate then build, unbuild,
            rebuild for a living, so inlove with the process of building
            products, building{" "}
            <span className="portfolio-link-ink">
              <a href="https://tryarlo.ai" target="_blank" rel="noreferrer">
                tryarlo.ai
              </a>
              <span className="portfolio-link-weight">,</span>{" "}
            </span>
            <span className="portfolio-link-muted">currently tinkering</span>
            <span className="portfolio-link-ink">
              <span className="portfolio-link-weight portfolio-link-space">
                {" "}
              </span>
              <a href="https://featherflow.com" target="_blank" rel="noreferrer">
                featherflow
              </a>
            </span>
          </p>
          <div className="portfolio-intro__actions">
            <a
              className="portfolio-contact-button"
              href="mailto:keshichukwuebuka@gmail.com?subject=Lets%20work%20together"
            >
              <span className="portfolio-contact-button__label">Let&apos;s talk</span>
            </a>
            <Link
              className="portfolio-freight-link"
              to="/automate-your-freight-team"
            >
              Automate your freight team
            </Link>
          </div>
        </motion.header>

        <section
          className="portfolio-work"
          aria-label="Selected product interfaces"
        >
          <div className="portfolio-row portfolio-row--top">
            <ProductUIImage ui={productUIs[0]} />
            <ProductUIImage ui={productUIs[1]} />
          </div>

          <div className="portfolio-row portfolio-row--details">
            <ProductUIImage ui={productUIs[2]} />
            <ProductUIImage ui={productUIs[3]} />
          </div>

          <div
            className="portfolio-row portfolio-row--spacer"
            aria-hidden="true"
          />

          <ProductUIImage ui={productUIs[4]} />
          <ProductUIImage ui={productUIs[5]} />

          <div className="portfolio-row portfolio-row--writing">
            <ProductUIImage ui={productUIs[6]} />
            <ProductUIImage ui={productUIs[7]} />
          </div>

          <div className="portfolio-row portfolio-row--mailbox">
            <ProductUIImage ui={productUIs[8]} />
            <ProductUIImage ui={productUIs[9]} />
          </div>
        </section>
      </div>
    </main>
  );
};

export default HomePage;
