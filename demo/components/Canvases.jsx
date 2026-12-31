export function Canvases() {
  return (
    <>
      <noscript>Enable JavaScript to compare the two backgrounds.</noscript>
      <div id="canvases"></div>
      <template id="mark">
        <svg
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="65 112 404 300"
        >
          <g fillRule="evenodd">
            <path
              fill="#F05B50"
              d="M65 190H86V210H105V222H128V210H148V190H168V234H155V249H129V267H154V280H171V239H181V230H191V220H199V210H345V221H357V232H368V240H380V276H426V290H439V315H459V326H469V364H452V344H441V330H416V344H402V364H387V325H397V315H410V299H380V342H370V354H360V368H341V354H325V368H304V354H256V368H235V354H218V368H198V352H188V343H176V304H135V293H121V280H108V248H79V234H65Z M219 248H244V296H219Z M304 248H329V296H304Z"
            />
            <path
              fill="#B77516"
              d="M98 112H137V124H150V187H137V200H98V187H86V124H98ZM106 132V181H130V132Z M418 341H441V393H455V412H401V393H418V367H407V354H418Z"
            />
            <path
              fill="#8275BC"
              d="M221 112H255V124H267V136H279V124H292V112H326V124H339V166H326V179H292V166H279V155H267V166H255V179H221V166H208V124H221Z M224 132V160H251V151H261V141H251V132Z M323 132H296V141H286V151H296V160H323Z"
            />
          </g>
        </svg>
      </template>
      <template id="panel">
        <section>
          <div className="columns" aria-hidden="true">
            <span>Original · α = 1</span> <span className="factor"></span>
          </div>
          <div className="pair">
            <figure aria-label="Original body contrast">
              <figcaption>
                <b></b>
              </figcaption>
            </figure>
            <figure aria-label="Adjusted body contrast">
              <figcaption>
                <b></b>
              </figcaption>
            </figure>
          </div>
        </section>
      </template>
    </>
  );
}
