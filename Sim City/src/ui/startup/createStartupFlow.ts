export interface StartupFlowOptions {
  onStart: () => void;
}

export interface StartupFlowController {
  mount: (container: HTMLElement) => void;
  dispose: () => void;
}

type StartupPage = 'intro' | 'instructions';

export function createStartupFlow(options: StartupFlowOptions): StartupFlowController {
  const root = document.createElement('section');
  root.className = 'startup-flow';

  root.innerHTML = `
    <div class="startup-backdrop"></div>
    <div class="startup-shell">
      <div class="startup-head">
        <div class="startup-mark">Civic Skyline</div>
        <div class="startup-steps">
          <span data-step="intro" class="is-active">Intro</span>
          <span data-step="instructions">Instructions</span>
        </div>
      </div>

      <article class="startup-page" data-page="intro">
        <h1>Build A Living City</h1>
        <p>
          Start from a small district, lay roads and utilities, then zone neighborhoods to grow your economy.
          Keep services strong and balance taxes to avoid a budget collapse.
        </p>
        <div class="startup-highlight-row">
          <div>
            <strong>Goal</strong>
            <span>Reach 5,000 residents with positive cashflow.</span>
          </div>
          <div>
            <strong>Loop</strong>
            <span>Plan, place, simulate, and respond to city alerts.</span>
          </div>
          <div>
            <strong>Services</strong>
            <span>Hospitals, parks, schools, police, and fire stations now impact growth.</span>
          </div>
        </div>
      </article>

      <article class="startup-page is-hidden" data-page="instructions">
        <h2>How To Play</h2>
        <ul>
          <li><strong>1-9</strong> select core build tools and zones, <strong>0</strong> inspect tiles.</li>
          <li><strong>H</strong> hospital, <strong>P</strong> park, <strong>O</strong> police, <strong>F</strong> fire, <strong>K</strong> school.</li>
          <li><strong>G</strong> power lines, <strong>N</strong> pipes, <strong>Space</strong> pause/resume, <strong>[</strong>/<strong>]</strong> speed.</li>
          <li><strong>F1-F5</strong> switch overlays for power, water, land value, and traffic.</li>
          <li><strong>S</strong> save, <strong>L</strong> load, <strong>U</strong> unlock next district.</li>
        </ul>
      </article>

      <div class="startup-actions">
        <button type="button" data-action="back" class="is-ghost" disabled>Back</button>
        <button type="button" data-action="next" class="is-primary">Next</button>
      </div>
    </div>
  `;

  const stepIntro = root.querySelector<HTMLElement>('[data-step="intro"]')!;
  const stepInstructions = root.querySelector<HTMLElement>('[data-step="instructions"]')!;
  const introPage = root.querySelector<HTMLElement>('[data-page="intro"]')!;
  const instructionsPage = root.querySelector<HTMLElement>('[data-page="instructions"]')!;
  const backButton = root.querySelector<HTMLButtonElement>('[data-action="back"]')!;
  const nextButton = root.querySelector<HTMLButtonElement>('[data-action="next"]')!;

  let page: StartupPage = 'intro';

  const render = (): void => {
    const introActive = page === 'intro';

    introPage.classList.toggle('is-hidden', !introActive);
    instructionsPage.classList.toggle('is-hidden', introActive);

    stepIntro.classList.toggle('is-active', introActive);
    stepInstructions.classList.toggle('is-active', !introActive);

    backButton.disabled = introActive;
    nextButton.textContent = introActive ? 'Next' : 'Start Game';
  };

  backButton.addEventListener('click', () => {
    page = 'intro';
    render();
  });

  nextButton.addEventListener('click', () => {
    if (page === 'intro') {
      page = 'instructions';
      render();
      return;
    }

    options.onStart();
  });

  render();

  return {
    mount: (container) => {
      container.appendChild(root);
    },
    dispose: () => {
      root.remove();
    }
  };
}
