(function () {
    const TrolleySystem = {
        group: null,
        cargoMesh: null,
        wheels: [],
        loadQuintals: 0,
        maxQuintals: 40,
        ratePerQuintal: 2275,
        statusEl: null,
        attachBtn: null,
        actionBtn: null,
        isAttached: true,

        init(scene) {
            const trolley = new THREE.Group();

            const bed = new THREE.Mesh(
                new THREE.BoxGeometry(2.3, 0.35, 3.8),
                new THREE.MeshLambertMaterial({ color: 0x37474f })
            );
            bed.position.y = 1.15;
            trolley.add(bed);

            const wallMat = new THREE.MeshLambertMaterial({ color: 0x1565c0 });
            const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 3.8), wallMat);
            leftWall.position.set(-1.07, 1.8, 0);
            trolley.add(leftWall);

            const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 3.8), wallMat);
            rightWall.position.set(1.07, 1.8, 0);
            trolley.add(rightWall);

            const backWall = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.1, 0.16), wallMat);
            backWall.position.set(0, 1.8, 1.82);
            trolley.add(backWall);

            const hitch = new THREE.Mesh(
                new THREE.BoxGeometry(0.35, 0.25, 1.4),
                new THREE.MeshLambertMaterial({ color: 0x212121 })
            );
            hitch.position.set(0, 1.05, -2.5);
            trolley.add(hitch);

            const wheelMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
            function addWheel(x) {
                const w = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.5, 16), wheelMat);
                w.rotation.z = Math.PI / 2;
                w.position.set(x, 0.75, 0.5);
                trolley.add(w);
                return w;
            }
            this.wheels = [addWheel(-1.35), addWheel(1.35)];

            const cargoGeo = new THREE.BoxGeometry(1.95, 0.9, 3.4);
            const cargoMat = new THREE.MeshLambertMaterial({ color: 0xfbc02d });
            this.cargoMesh = new THREE.Mesh(cargoGeo, cargoMat);
            this.cargoMesh.position.set(0, 1.75, 0);
            this.cargoMesh.visible = false;
            trolley.add(this.cargoMesh);

            trolley.position.set(0, 0, 6.2);
            scene.add(trolley);
            this.group = trolley;

            this.createUI();
        },

        createUI() {
            const uiLayer = document.getElementById("ui-layer");
            if (!uiLayer) return;

            const box = document.createElement("div");
            box.style.cssText =
                "position:absolute;left:10px;top:54px;background:rgba(0,0,0,0.75);color:#fff;" +
                "padding:8px 12px;border-radius:14px;border:1px solid #ffb300;font-size:12px;" +
                "pointer-events:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap;";

            this.statusEl = document.createElement("span");
            this.statusEl.textContent = "🛒 Trolley: 0/40 qtl";

            this.attachBtn = document.createElement("button");
            this.attachBtn.textContent = "Detach";
            this.attachBtn.style.cssText =
                "background:#ffb300;color:#000;border:none;border-radius:10px;padding:4px 9px;font-weight:bold;cursor:pointer;";
            this.attachBtn.addEventListener("click", () => {
                this.isAttached = !this.isAttached;
                this.attachBtn.textContent = this.isAttached ? "Detach" : "Attach";
            });

            this.actionBtn = document.createElement("button");
            this.actionBtn.textContent = "Load / Sell";
            this.actionBtn.style.cssText =
                "background:#00e676;color:#000;border:none;border-radius:10px;padding:4px 9px;font-weight:bold;cursor:pointer;";
            this.actionBtn.addEventListener("click", () => this.handleAction());

            box.append(this.statusEl, this.attachBtn, this.actionBtn);
            uiLayer.appendChild(box);
        },

        handleAction() {
            if (!window.tractor) return;
            const pos = this.group.position;

            const distFarm = Math.hypot(pos.x - 28, pos.z - (-10));
            const distMandi = Math.hypot(pos.x - (-15), pos.z - 15);

            if (distFarm < 26) {
                this.loadQuintals = Math.min(this.maxQuintals, this.loadQuintals + 20);
                this.updateCargoVisual();
                this.updateStatus("Khet se Gehu load hua!");
            } else if (distMandi < 18 && this.loadQuintals > 0) {
                const earned = this.loadQuintals * this.ratePerQuintal;
                this.loadQuintals = 0;
                this.updateCargoVisual();
                if (typeof window.addMoney === "function") {
                    window.addMoney(earned);
                }
                this.updateStatus("Mandi mein bik gaya: +₹" + earned);
            } else if (distMandi < 18) {
                this.updateStatus("Mandi: Pehle khet se load karein");
            } else {
                this.updateStatus("Khet (28,-10) ya Mandi (-15,15) ke paas jayein");
            }
        },

        updateCargoVisual() {
            if (!this.cargoMesh) return;
            const ratio = this.loadQuintals / this.maxQuintals;
            this.cargoMesh.visible = ratio > 0;
            this.cargoMesh.scale.y = Math.max(0.15, ratio);
            this.cargoMesh.position.y = 1.3 + (0.9 * this.cargoMesh.scale.y) / 2;
        },

        updateStatus(note) {
            if (!this.statusEl) return;
            const base = `🛒 Trolley: ${this.loadQuintals}/${this.maxQuintals} qtl`;
            this.statusEl.textContent = note ? `${base} • ${note}` : base;
        },

        update(tractor, speed) {
            if (!this.group || !tractor) return;

            if (this.isAttached) {
                const targetPos = new THREE.Vector3(0, 0, 6.2).applyMatrix4(tractor.matrixWorld);
                this.group.position.lerp(targetPos, 0.25);

                const dx = tractor.position.x - this.group.position.x;
                const dz = tractor.position.z - this.group.position.z;
                const targetAngle = Math.atan2(-dx, -dz);
                this.group.rotation.y = targetAngle;
            }

            if (Math.abs(speed) > 0.01 && this.isAttached) {
                for (const w of this.wheels) {
                    w.rotation.x -= speed * 0.65;
                }
            }
        }
    };

    window.TrolleySystem = TrolleySystem;
})();
