const WHATSAPP_NUMBER = ""; // Configure com código do país e DDD, somente dígitos.

const PRODUCTS = {
  folhas: { name: "Folhas da estação", price: 28 },
  bruschetta: { name: "Bruschetta da horta", price: 24 },
  massa: { name: "Massa do momento", price: 48 },
  legumes: { name: "Legumes na brasa", price: 42 },
  creme: { name: "Creme de baunilha", price: 22 },
  refresco: { name: "Refresco da casa", price: 14 },
};

const cart = new Map();
const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const menuGrid = document.querySelector("#menuGrid");
const cartDialog = document.querySelector("#cartDialog");
const cartLines = document.querySelector("#cartLines");
const cartEmpty = document.querySelector("#cartEmpty");
const cartTotal = document.querySelector("#cartTotal");
const sendOrder = document.querySelector("#sendOrder");
const cartStatus = document.querySelector("#cartStatus");
const orderNotice = document.querySelector("#orderNotice");

function totals() {
  let quantity = 0;
  let total = 0;
  cart.forEach((count, id) => {
    quantity += count;
    total += PRODUCTS[id].price * count;
  });
  return { quantity, total };
}

function renderCart() {
  const { quantity, total } = totals();
  document.querySelectorAll(".cart-count").forEach((badge) => {
    badge.textContent = String(quantity);
    badge.setAttribute("aria-label", `${quantity} itens na sacola`);
  });
  cartEmpty.hidden = quantity > 0;
  cartLines.innerHTML = "";
  cart.forEach((count, id) => {
    const product = PRODUCTS[id];
    const line = document.createElement("article");
    line.className = "cart-line";
    line.innerHTML = `
      <div><h3>${product.name}</h3><p>${money.format(product.price)} cada</p></div>
      <div class="quantity-controls" aria-label="Quantidade de ${product.name}">
        <button type="button" data-change="${id}" data-delta="-1" aria-label="Remover uma unidade de ${product.name}">−</button>
        <output aria-live="polite">${count}</output>
        <button type="button" data-change="${id}" data-delta="1" aria-label="Adicionar uma unidade de ${product.name}">+</button>
      </div>
      <span class="line-subtotal">${money.format(product.price * count)}</span>`;
    cartLines.append(line);
  });
  cartTotal.textContent = money.format(total);
  sendOrder.disabled = quantity === 0;
}

document.querySelectorAll(".cart-trigger").forEach((button) => {
  button.addEventListener("click", () => cartDialog.showModal());
});
document.querySelector(".close-cart").addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) cartDialog.close();
});

menuGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = button.dataset.add;
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  cartStatus.textContent = `${PRODUCTS[id].name} adicionado à sacola. Total demonstrativo: ${money.format(totals().total)}.`;
});

cartLines.addEventListener("click", (event) => {
  const button = event.target.closest("[data-change]");
  if (!button) return;
  const id = button.dataset.change;
  const next = (cart.get(id) || 0) + Number(button.dataset.delta);
  if (next <= 0) cart.delete(id);
  else cart.set(id, next);
  renderCart();
  orderNotice.textContent = "";
});

document.querySelectorAll(".category-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".category-tab").forEach((candidate) => {
      const selected = candidate === tab;
      candidate.classList.toggle("is-active", selected);
      candidate.setAttribute("aria-pressed", String(selected));
    });
    const category = tab.dataset.category;
    document.querySelectorAll(".menu-card").forEach((card) => {
      card.hidden = category !== "todos" && card.dataset.category !== category;
    });
  });
});

sendOrder.addEventListener("click", () => {
  if (!totals().quantity) return;
  if (!/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
    orderNotice.textContent = "Demonstração: configure o WhatsApp em script.js para preparar o envio.";
    return;
  }
  const lines = [...cart.entries()].map(([id, quantity]) => {
    const product = PRODUCTS[id];
    return `• ${product.name} × ${quantity} — ${money.format(product.price * quantity)}`;
  });
  const message = ["Olá! Gostaria de consultar este pedido:", ...lines, `Total demonstrativo: ${money.format(totals().total)}`, "Estou ciente de que o pedido depende de confirmação do restaurante."].join("\n");
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  orderNotice.textContent = "Resumo aberto no WhatsApp. O restaurante ainda precisa responder para confirmar disponibilidade.";
});

document.querySelectorAll(".menu-section,.story,.ambience,.visit-grid,.menu-card").forEach((element) => element.classList.add("reveal"));
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}

renderCart();
