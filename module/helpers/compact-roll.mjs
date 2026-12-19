/**
 * Shared helpers for compact roll chat cards (initiative, attack, damage, spellcasting)
 */

const COMPACT_ROLL_TEMPLATE = "systems/conan-the-hyborian-age/templates/chat/compact-roll.hbs";

/**
 * Render a compact roll card
 * @param {object} data - Template data (see templates/chat/compact-roll.hbs)
 * @returns {Promise<string>} Rendered HTML
 */
export function renderCompactRoll(data) {
  // Two operands and a total already fit the standard three-column layout.
  if (data.terms?.length >= 3 && data.terms.some(term => term.poisonPenalty)) {
    data = {
      ...data,
      hasPoisonPenalty: true,
      totalLabel: game.i18n.localize("CONAN.Roll.total"),
      terms: data.terms.map(term => term.shortLabelKey
        ? { ...term, label: game.i18n.localize(term.shortLabelKey) }
        : term)
    };
  }
  return foundry.applications.handlebars.renderTemplate(COMPACT_ROLL_TEMPLATE, data);
}

/** Shared equation for NPC tests, attacks, initiative and spellcasting. */
export function attributeTerms({ die, value, modifier, poisonPenalty, winds = false, attributePoisoned = false }) {
  const terms = [
    {
      label: game.i18n.localize("CONAN.Roll.attributeDie"),
      shortLabelKey: "CONAN.Roll.attributeDieShort",
      value: die,
      winds
    },
    {
      operator: "+",
      label: game.i18n.localize("CONAN.Roll.attributeValue"),
      shortLabelKey: "CONAN.Roll.attributeValueShort",
      value,
      poison: attributePoisoned
    }
  ];
  if (modifier !== 0) terms.push(modifierTerm(modifier));
  if (poisonPenalty !== 0) terms.push(poisonTerm(Math.abs(poisonPenalty)));
  return terms;
}

/**
 * Build an equation term for a signed modifier
 * @param {number} value - Signed modifier value
 * @returns {object}
 */
export function modifierTerm(value) {
  return {
    operator: value < 0 ? "−" : "+",
    label: game.i18n.localize("CONAN.Dialog.difficulty.modifierLabel"),
    shortLabelKey: "CONAN.Roll.modifierShort",
    value: Math.abs(value)
  };
}

/**
 * Build an equation term for the poison penalty (effect 2)
 * @param {number} multiplier - Penalty size
 * @returns {object}
 */
export function poisonTerm(multiplier) {
  return {
    operator: "−",
    label: game.i18n.localize("CONAN.Roll.poisonPenalty"),
    value: multiplier,
    poison: true,
    poisonPenalty: true
  };
}

/**
 * Build the Flex die row data
 * @param {object} options
 * @param {boolean} options.disabled - Flex die locked by poison
 * @param {number} options.result - Flex die result
 * @param {boolean} options.triggered - Flex effect triggered
 * @returns {object}
 */
export function flexRow({ disabled = false, result = 0, triggered = false }) {
  return { disabled, result, triggered };
}

/**
 * Build the "Deal damage" action for damage cards
 * @param {Actor} actor - The attacking actor
 * @param {number} damage - Total damage
 * @returns {object}
 */
export function dealDamageAction(actor, damage) {
  return {
    buttonClass: "deal-pc-damage-btn",
    icon: "fa-heart-broken",
    label: game.i18n.localize("CONAN.Damage.DealDamage"),
    data: {
      damage,
      "attacker-id": actor._id || actor.id,
      "token-id": actor.token?.id || "",
      "scene-id": actor.token?.parent?.id || ""
    }
  };
}
