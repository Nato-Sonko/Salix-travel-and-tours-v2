"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const iconLibrary = window.lucide;

  function renderIcons() {
    if (iconLibrary) iconLibrary.createIcons();
  }
  renderIcons();

  const mobileButton = one("#mobile-menu-btn");
  const mobileNav = one("#mobile-nav");
  function closeMobileNav(restoreFocus = false) {
    mobileNav?.classList.remove("is-open");
    mobileButton?.setAttribute("aria-expanded", "false");
    mobileButton?.setAttribute("aria-label", "Open menu");
    if (restoreFocus) mobileButton?.focus();
  }

  mobileButton?.addEventListener("click", () => {
    const expanded = mobileButton.getAttribute("aria-expanded") === "true";
    mobileButton.setAttribute("aria-expanded", String(!expanded));
    mobileButton.setAttribute("aria-label", expanded ? "Open menu" : "Close menu");
    mobileNav?.classList.toggle("is-open", !expanded);
  });
  all("#mobile-nav a").forEach((link) => link.addEventListener("click", () => closeMobileNav()));
  document.addEventListener("pointerdown", (event) => {
    const menuIsOpen = mobileButton?.getAttribute("aria-expanded") === "true";
    if (menuIsOpen && !mobileNav?.contains(event.target) && !mobileButton?.contains(event.target)) {
      closeMobileNav();
    }
  });

  all(".faq-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const answer = document.getElementById(button.getAttribute("aria-controls"));
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      if (answer) answer.hidden = expanded;
    });
  });

  
one("#flight-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const departureInput = one("#departure");
    const destinationInput = one("#destination");
    const dateInput = one("#travel-date");

    const departure = departureInput.value.trim();
    const destination = destinationInput.value.trim();

    departureInput.setCustomValidity(
        departure ? "" : "Enter a departure city."
    );

    destinationInput.setCustomValidity(
        destination ? "" : "Enter a destination."
    );

    if (
        departure &&
        destination &&
        departure.toLowerCase() === destination.toLowerCase()
    ) {
        destinationInput.setCustomValidity(
            "Departure and destination must be different cities."
        );
    }

    const today = new Date();

    const localDate = `${today.getFullYear()}-${String(
        today.getMonth() + 1
    ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    dateInput.setCustomValidity(
        dateInput.value && dateInput.value < localDate
            ? "Choose today or a future travel date."
            : ""
    );

    if (!event.currentTarget.reportValidity()) return;

    // Collect the customer's information
    const flightRequest = {
        full_name: one("#full-name").value.trim(),
        email: one("#email").value.trim(),
        phone: one("#phone").value.trim(),
        departure: departure,
        destination: destination,
        travel_date: dateInput.value,
        passengers: Number(one("#passengers").value),
        travel_class: one("#travel-class").value
    };

    try {
        // Send the information to our Express backend
        const response = await fetch(
            "http://localhost:5100/api/flight-requests",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(flightRequest)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        alert("Your flight request has been submitted successfully!");

        event.currentTarget.reset();

    } catch (error) {
        console.error("Flight request error:", error);

        alert(
            "Sorry, we could not submit your request. Please try again."
        );
    }
});

  const publicSite = one("#public-site");
  const adminPanel = one("#admin-panel");
  const toggleButton = one("#admin-toggle-fab");
  let adminVisible = false;
  toggleButton?.addEventListener("click", () => {
    adminVisible = !adminVisible;
    publicSite.hidden = adminVisible;
    adminPanel.hidden = !adminVisible;
    toggleButton.setAttribute("aria-label", adminVisible ? "Return to website" : "Open admin demo preview");
    toggleButton.title = adminVisible ? "Return to website" : "Open admin demo preview";
    const icon = document.createElement("i");
    icon.dataset.lucide = adminVisible ? "globe" : "settings";
    icon.setAttribute("aria-hidden", "true");
    toggleButton.replaceChildren(icon);
    renderIcons();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  one("#back-to-site-btn")?.addEventListener("click", () => toggleButton?.click());

  const permissionOptions = [
    ["view_bookings", "View Bookings"],
    ["create_edit_bookings", "Create/Edit Bookings"],
    ["manage_payments", "Manage Payments"],
    ["issue_refunds", "Issue Refunds"],
    ["manage_visa_cases", "Manage Visa Cases"],
    ["edit_site_content", "Edit Site Content"],
    ["manage_users", "Manage Users"],
    ["export_reports", "Export Reports"]
  ];
  const demo = { roles: [], users: [], audit: [], versions: [] };
  let editingRoleIndex = null;

  function addTextCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value || "—";
    row.append(cell);
  }

  function addAudit(action, target) {
    demo.audit.unshift({ time: new Date(), actor: "Demo Admin", action, target });
    demo.audit = demo.audit.slice(0, 50);
    renderAudit();
  }

  function openModal(modal, opener = document.activeElement) {
    if (!modal) return;
    modal.hidden = false;
    modalOpener = opener;
    activeModal = modal;
    one("input, button, select, textarea", modal)?.focus();
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    if (activeModal === modal) {
      activeModal = null;
      const returnTarget = modalOpener?.isConnected ? modalOpener : one("#add-role-btn");
      returnTarget?.focus();
      modalOpener = null;
    }
  }

  let activeModal = null;
  let modalOpener = null;

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (activeModal) closeModal(activeModal);
      else if (mobileButton?.getAttribute("aria-expanded") === "true") closeMobileNav(true);
      return;
    }
    if (event.key !== "Tab" || !activeModal) return;

    const focusable = all('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', activeModal)
      .filter((element) => element.getClientRects().length > 0);
    if (!focusable.length) {
      event.preventDefault();
      activeModal.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !activeModal.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !activeModal.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  });

  all(".modal-backdrop").forEach((backdrop) => backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal(backdrop);
  }));

  function renderRoleOptions() {
    const select = one("#invite-role");
    if (!select) return;
    select.replaceChildren();
    const roles = demo.roles.length ? demo.roles.map((role) => role.name) : ["Team Member"];
    roles.forEach((name) => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      select.append(option);
    });
  }

  function renderRoles() {
    const list = one("#roles-list");
    if (!list) return;
    list.replaceChildren();
    one("#roles-empty").hidden = demo.roles.length > 0;
    demo.roles.forEach((role, index) => {
      const card = document.createElement("article");
      card.className = "role-card";
      const header = document.createElement("div");
      header.className = "role-card-header";
      const title = document.createElement("h3");
      title.textContent = role.name;
      const actions = document.createElement("div");
      actions.className = "inline-actions";
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "text-button";
      edit.textContent = "Edit";
      edit.addEventListener("click", (event) => openRoleModal(index, event.currentTarget));
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "text-button danger";
      remove.textContent = "Delete";
      remove.addEventListener("click", () => {
        const assignedUsers = demo.users.filter((user) => user.role === role.name);
        const status = one("#role-action-status");
        if (assignedUsers.length) {
          status.textContent = `Cannot delete "${role.name}" in this demo because ${assignedUsers.length} team member(s) still use it. Reassign them first.`;
          status.hidden = false;
          addAudit("Blocked role deletion (assigned users)", role.name);
          return;
        }
        demo.roles.splice(index, 1);
        status.textContent = `Role "${role.name}" was deleted in this local demo only. No real admin data changed.`;
        status.hidden = false;
        addAudit("Deleted demo role", role.name);
        renderRoles();
      });
      actions.append(edit, remove);
      header.append(title, actions);
      const tags = document.createElement("div");
      tags.className = "role-permissions";
      role.permissions.forEach((key) => {
        const tag = document.createElement("span");
        tag.className = "permission-tag";
        tag.textContent = permissionOptions.find(([permission]) => permission === key)?.[1] || key;
        tags.append(tag);
      });
      card.append(header, tags);
      list.append(card);
    });
    renderRoleOptions();
  }

  function openRoleModal(index = null, opener = document.activeElement) {
    editingRoleIndex = index;
    const role = index === null ? null : demo.roles[index];
    one("#role-modal-title").textContent = role ? "Edit Role" : "Create Role";
    one("#role-name-input").value = role?.name || "";
    const list = one("#perm-toggles");
    list.replaceChildren();
    permissionOptions.forEach(([key, label]) => {
      const row = document.createElement("label");
      row.className = "permission-row";
      const text = document.createElement("span");
      text.textContent = label;
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = key;
      checkbox.checked = role?.permissions.includes(key) || false;
      row.append(text, checkbox);
      list.append(row);
    });
    openModal(one("#role-modal"), opener);
  }

  one("#admin-nav")?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-tab]");
    if (!button) return;
    all("#admin-nav .admin-sidebar-link").forEach((item) => item.classList.toggle("active", item === button));
    all(".admin-tab").forEach((tab) => { tab.hidden = tab.id !== `tab-${button.dataset.tab}`; });
  });

  one("#add-role-btn")?.addEventListener("click", (event) => openRoleModal(null, event.currentTarget));
  one("#role-cancel-btn")?.addEventListener("click", () => closeModal(one("#role-modal")));
  one("#role-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = one("#role-name-input").value.trim();
    const selected = all("#perm-toggles input:checked").map((input) => input.value);
    const status = one("#role-action-status");
    if (editingRoleIndex === null) {
      demo.roles.push({ name, permissions: selected });
      addAudit("Created demo role", name);
      status.textContent = "Role created in this local demo only. No real admin data changed.";
    } else {
      demo.roles[editingRoleIndex] = { name, permissions: selected };
      addAudit("Updated demo role", name);
      status.textContent = "Role updated in this local demo only. No real admin data changed.";
    }
    status.hidden = false;
    event.currentTarget.reset();
    closeModal(one("#role-modal"));
    renderRoles();
  });

  function renderUsers() {
    const body = one("#users-tbody");
    if (!body) return;
    const query = one("#user-search").value.trim().toLowerCase();
    const users = demo.users.filter((user) => `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query));
    body.replaceChildren();
    one("#users-empty").hidden = users.length > 0;
    users.forEach((user) => {
      const row = document.createElement("tr");
      [user.name, user.email].forEach((value) => addTextCell(row, value));
      const roleCell = document.createElement("td");
      const roleSelect = document.createElement("select");
      roleSelect.className = "role-assignment";
      roleSelect.setAttribute("aria-label", `Role for ${user.name}`);
      const roleNames = [...new Set(["Team Member", ...demo.roles.map((role) => role.name), user.role])];
      roleNames.forEach((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        option.selected = name === user.role;
        roleSelect.append(option);
      });
      roleSelect.addEventListener("change", () => {
        const previousRole = user.role;
        user.role = roleSelect.value;
        one("#user-action-status").textContent = `${user.name}'s role changed from ${previousRole} to ${user.role} in this local demo only.`;
        one("#user-action-status").hidden = false;
        addAudit("Reassigned demo team member", `${user.name}: ${previousRole} to ${user.role}`);
        renderUsers();
      });
      roleCell.append(roleSelect);
      row.append(roleCell);
      addTextCell(row, user.active ? "Active" : "Inactive");
      const actionCell = document.createElement("td");
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "text-button";
      toggle.textContent = user.active ? "Deactivate" : "Activate";
      toggle.addEventListener("click", () => {
        user.active = !user.active;
        one("#user-action-status").textContent = `Demo team member ${user.name} marked ${user.active ? "active" : "inactive"} locally. No account access changed.`;
        one("#user-action-status").hidden = false;
        addAudit(`${user.active ? "Activated" : "Deactivated"} demo team member`, user.name);
        renderUsers();
      });
      actionCell.append(toggle);
      row.append(actionCell);
      body.append(row);
    });
  }

  one("#user-search")?.addEventListener("input", renderUsers);
  one("#invite-user-btn")?.addEventListener("click", (event) => openModal(one("#invite-modal"), event.currentTarget));
  one("#invite-cancel-btn")?.addEventListener("click", () => closeModal(one("#invite-modal")));
  one("#invite-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = one("#invite-name").value.trim();
    demo.users.push({ name, email: one("#invite-email").value.trim(), role: one("#invite-role").value, active: true });
    one("#user-action-status").textContent = `Demo invitation for ${name} was added locally. No email was sent and no account was created.`;
    one("#user-action-status").hidden = false;
    addAudit("Prepared demo invitation (no email sent)", name);
    event.currentTarget.reset();
    closeModal(one("#invite-modal"));
    renderUsers();
  });

  function renderAudit() {
    const body = one("#audit-tbody");
    if (!body) return;
    body.replaceChildren();
    one("#audit-empty").hidden = demo.audit.length > 0;
    demo.audit.forEach((entry) => {
      const row = document.createElement("tr");
      [entry.time.toLocaleString(), entry.actor, entry.action, entry.target].forEach((value) => addTextCell(row, value));
      body.append(row);
    });
    const activity = one("#recent-activity-list");
    activity.replaceChildren();
    if (!demo.audit.length) {
      const empty = document.createElement("p");
      empty.className = "admin-empty";
      empty.textContent = "No demo activity yet.";
      activity.append(empty);
    } else {
      demo.audit.slice(0, 5).forEach((entry) => {
        const item = document.createElement("p");
        item.textContent = `${entry.actor} ${entry.action}: ${entry.target}`;
        activity.append(item);
      });
    }
    one("#stat-activity-count").textContent = String(demo.audit.length);
  }

  function renderVersions() {
    const body = one("#version-8-tbody");
    body.replaceChildren();
    one("#version-8-empty").hidden = demo.versions.length > 0;
    demo.versions.forEach((version) => {
      const row = document.createElement("tr");
      [version.name, version.status, version.owner, version.date, version.notes || "—"].forEach((value) => addTextCell(row, value));
      body.append(row);
    });
  }

  one("#version-date").value = new Date().toISOString().slice(0, 10);
  one("#version-8-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const versionName = one("#version-name").value.trim();
    demo.versions.unshift({
      name: versionName,
      status: one("#version-status").value,
      owner: one("#version-owner").value.trim(),
      date: one("#version-date").value,
      notes: one("#version-notes").value.trim()
    });
    event.currentTarget.reset();
    one("#version-date").value = new Date().toISOString().slice(0, 10);
    renderVersions();
    addAudit("Saved Version 8 demo entry", versionName);
    const saved = one("#version-save-status");
    saved.textContent = "Saved in this local demo only.";
    saved.hidden = false;
    window.setTimeout(() => { saved.hidden = true; }, 2500);
  });

  renderRoles();
  renderUsers();
  renderAudit();
  renderVersions();
});
