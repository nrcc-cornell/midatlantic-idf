import React, { useState } from "react";
import HelpOutlineIcon from "@material-ui/icons/HelpOutline";

import "../styles/Legend.scss";
import { getLegendGradient, getLegendPosition, getLegendTicks } from "../utils/colorScale";

export default function Legend() {
  const [isShown, setIsShown] = useState(false);

  return (
    <div className="legend-controls-container">
      <div id="legend-wrapper">
        <div id="legend">
          <div id="legend-color" style={{
            backgroundImage: getLegendGradient()
          }}>
          </div>
        </div>
        <div id="legend-units">
          <div id="legend-title">
            <span>Median County Change Factor</span>
            <div id="cf-definition"
              onMouseEnter={() => setIsShown(true)}
              onMouseLeave={() => setIsShown(false)}
            >
              <HelpOutlineIcon />
              {isShown && <div id="cf-definition-popper">The Change Factor is the ratio between future and historic IDF curve values and represents the change we anticipate in the magnitude of precipitation events. A change factor of 1.0 indicates no change between historic and future conditions.</div>}
            </div>
          </div>
          {getLegendTicks().map((tick) => (
            <div
              key={tick}
              className="legend-text"
              style={{ left: `${getLegendPosition(tick)}%` }}
            >
              {tick.toFixed(1)}
            </div>
          ))}
        </div>
      </div>
      
      <div id="legend-lines">
        <div className="legend-item">
          <div className="line-wrapper">
            <div id="line-cbw"></div>
          </div>
          <div id="line-label">Watershed Boundary</div>
        </div>
        <div className="legend-item">
          <div className="line-wrapper">
            <div id="line-state"></div>
          </div>
          <div id="line-label">State Border</div>
        </div>
      </div>
    </div>
  );
}