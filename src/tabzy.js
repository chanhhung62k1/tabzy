function Tabzy(selector, options = {}) {
  this.container = document.querySelector(selector);
  if (!this.container) {
    console.error(`Tabzy: No container found for selector '${selector}'`);
    return;
  }

  this.tabs = Array.from(this.container.querySelectorAll("li a"));

  if (!this.tabs.length) {
    console.error(`Tabzy: No tabs found inside the container`);
    return;
  }
  this.panels = this._getPanel();

  if (this.tabs.length !== this.panels.length) return;

  this.option = Object.assign(
    {
      activeClassName: "tabzy--active",
      remember: false,
      onChange: null,
    },
    options,
  );
  this._cleanRegex = /[^a-zA-Z0-9]/g;
  this._paramsKey = this._normalize(selector);
  this._originalHTML = this.container.innerHTML;
  this._init();
}

Tabzy.prototype._getPanel = function () {
  return this.tabs
    .map((tab) => {
      const panel = document.querySelector(tab.getAttribute("href"));

      if (!panel) {
        console.error(
          `Tabzy: No panel found for selector "${tab.getAttribute("href")}"`,
        );
      }
      return panel;
    })
    .filter(Boolean);
};

Tabzy.prototype._init = function () {
  const param = new URLSearchParams(location.search);
  const currentTab = param.get(this._paramsKey);
  const tabToActivate =
    (this.option.remember &&
      currentTab &&
      this.tabs.find(
        (tab) => this._normalize(tab.getAttribute("href")) === currentTab,
      )) ||
    this.tabs[0];

  this._currentTab = tabToActivate;
  this._activateTab(tabToActivate, false, false);
  this.tabs.forEach((tab) => {
    tab.onclick = (event) => {
      event.preventDefault();
      this._tryActivateTab(tab);
    };
  });
};

Tabzy.prototype._normalize = function (value) {
  return value.replace(this._cleanRegex, "");
};

Tabzy.prototype._tryActivateTab = function (tab) {
  if (this._currentTab !== tab) {
    this._currentTab = tab;
    this._activateTab(tab);
  }
};

Tabzy.prototype._activateTab = function (
  tab,
  triggerOnchange = true,
  updateURL = this.option.remember,
) {
  this.tabs.forEach((tab) => {
    tab.closest("li").classList.remove(this.option.activeClassName);
  });

  tab.closest("li").classList.add(this.option.activeClassName);

  this.panels.forEach((panel) => (panel.hidden = true));

  const index = this.tabs.indexOf(tab);
  const panelActive = this.panels[index];

  panelActive.hidden = false;

  if (updateURL) {
    const params = new URLSearchParams(location.search);

    params.set(this._paramsKey, this._normalize(tab.getAttribute("href")));
    history.replaceState(null, "", `?${params.toString()}`);
  }

  if (triggerOnchange && typeof this.option.onChange === "function") {
    this.option.onChange({
      tab,
      panel: panelActive,
    });
  }
};

Tabzy.prototype.switch = function (input) {
  const tab =
    typeof input === "string"
      ? this.tabs.find((tab) => tab.getAttribute("href") === input)
      : this.tabs.includes(input)
        ? input
        : null;

  if (!tab) {
    console.error(`Tabzy: Invalid input '${input}'`);
    return;
  }

  this._tryActivateTab(tab);
};

Tabzy.prototype.destroy = function () {
  const params = new URLSearchParams(location.search);

  params.delete(this._paramsKey);
  history.replaceState(
    null,
    "",
    params.toString() ? `?${params}` : location.pathname,
  );
  this.container.innerHTML = this._originalHTML;
  this.panels.forEach((panel) => (panel.hidden = false));
  this.container = null;
  this.tabs = null;
  this.panels = null;
  this._currentTab = null;
  this.option = null;
};
