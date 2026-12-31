import { Slider } from "@crab/ui";
export function Explanation() {
  return (
    <>
      <div
        className="equation"
        role="math"
        aria-label="Raw color equals background plus alpha times the difference between source and background"
      >
        <i>C</i> <sub>raw</sub> = <i>C</i> <sub>b</sub> + α ( <i>C</i>{" "}
        <sub>s</sub> − <i>C</i> <sub>b</sub> )
      </div>
      <div className="scale-head">
        <span>Drag either strip.</span>
        <output id="probe-value" htmlFor="probe"></output>
      </div>
      <div className="ribbons">
        <div className="axis" aria-hidden="true">
          <span>−2.5</span>{" "}
          <span>
            {" "}
            0 <span>· Background</span>
          </span>
          <span>
            {" "}
            1 <span>· Source</span>
          </span>
          <span>2.5</span>
        </div>
        <div className="track">
          <span></span>
        </div>
        <div className="track">
          <span></span>
        </div>
        <Slider id="probe" aria-label="Explore alpha on both color scales" />
      </div>
      <div className="ratio">
        <math aria-label="Contrast equals lighter luminance plus 0.05 divided by darker luminance plus 0.05">
          <mtext>Contrast</mtext> <mo>=</mo>
          <mfrac>
            <mrow>
              <msub>
                <mi>Y</mi> <mtext>lighter</mtext>
              </msub>
              <mo>+</mo> <mn>0.05</mn>
            </mrow>
            <mrow>
              <msub>
                <mi>Y</mi> <mtext>darker</mtext>
              </msub>
              <mo>+</mo> <mn>0.05</mn>
            </mrow>
          </mfrac>
        </math>
        <span>
          We compare the body and its background after clipping in linear RGB.
          The examples use 3∶1 as a reference.
        </span>
      </div>
    </>
  );
}
