import { Slider, Switch } from "@crab/ui";
export function Controls() {
  return (
    <>
      <div className="adjust">
        <div className="slider">
          <div className="alpha-head">
            <label htmlFor="alpha">Alpha</label>
            <output id="value" htmlFor="alpha"></output>
            <button id="flip">Flip sign</button>
          </div>
          <Slider id="alpha" min="-2.5" max="2.5" step="0.01" />
          <Switch className="ticks" label="Set alpha">
            <button data-alpha="-2.5">−2.5</button>
            <button data-alpha="-1">−1</button>
            <button data-alpha="0">0</button> <button data-alpha="1">1</button>
            <button data-alpha="2.5">2.5</button>
          </Switch>
        </div>
        <div className="colors">
          <label>
            Body <input type="color" id="source" /> <span></span>
          </label>
          <label>
            Background 1 <input type="color" /> <span></span>
          </label>
          <label>
            Background 2 <input type="color" /> <span></span>
          </label>
        </div>
      </div>
      <div className="outcome" aria-live="polite">
        <p id="note"></p> <p id="direction"></p>
      </div>
    </>
  );
}
