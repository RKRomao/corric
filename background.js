class BackgroundAnimation {
    constructor() {
        this.canvas = document.createElement('canvas');
        document.body.insertBefore(this.canvas, document.body.firstChild);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.maxParticles = 80;
        this.particleCount = 40;
        this.colors = ['#00ff88', '#00ccff', '#9933ff'];
        this.mouse = { x: null, y: null, radius: 150 };
        
        // Configuração de interatividade com o mouse
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.x;
            this.mouse.y = e.y;
        });
        
        // Resetar posição do mouse quando sair da janela
        window.addEventListener('mouseout', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
        
        this.init();
        this.animate();
        window.addEventListener('resize', () => this.onResize());
    }

    init() {
        this.resize();
        this.createParticles();
    }

    resize() {
        try {
            this.canvas.width = Math.max(100, window.innerWidth || 800);
            this.canvas.height = Math.max(100, window.innerHeight || 600);
            
            // Se o canvas for muito grande, limitar o número de partículas
            const area = this.canvas.width * this.canvas.height;
            this.maxParticles = Math.min(100, Math.floor(area / 10000));
            this.particleCount = Math.min(50, Math.floor(area / 15000));
            
            // Se o número de partículas for muito diferente, recriá-las
            if (Math.abs(this.particles.length - this.particleCount) > 10) {
                this.particles = [];
                this.createParticles();
            }
        } catch (e) {
            console.error('Erro ao redimensionar canvas:', e);
        }
    }

    createParticles() {
        // Garantir que temos dimensões válidas
        const width = this.canvas.width || window.innerWidth;
        const height = this.canvas.height || window.innerHeight;
        
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.max(0.1, Math.random() * 2 + 1),
                baseSize: Math.max(0.1, Math.random() * 2 + 1),
                color: this.colors[Math.floor(Math.random() * this.colors.length)] || '#00ccff',
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                baseSpeedX: (Math.random() - 0.5) * 0.5,
                baseSpeedY: (Math.random() - 0.5) * 0.5,
                connections: []
            });
        }
    }

    onResize() {
        this.resize();
    }

    draw() {
        // Fundo gradiente suave
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, '#0a0f19');
        gradient.addColorStop(1, '#0f172a');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Atualizar e desenhar partículas
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            
            // Interação com o mouse
            if (this.mouse.x && this.mouse.y) {
                const dx = p.x - this.mouse.x;
                const dy = p.y - this.mouse.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const maxDistance = 150;
                
                if (distance < this.mouse.radius) {
                    // Repelir partículas do mouse
                    const angle = Math.atan2(dy, dx);
                    const force = (1 - distance / this.mouse.radius) * 5;
                    
                    p.x += Math.cos(angle) * force;
                    p.y += Math.sin(angle) * force;
                    
                    // Aumentar partículas próximas ao mouse
                    p.size = Math.min(5, p.baseSize + (1 - distance / this.mouse.radius) * 3);
                    
                    // Conectar partículas próximas ao mouse
                    if (distance < maxDistance / 2) {
                        this.ctx.beginPath();
                        this.ctx.strokeStyle = `rgba(0, 204, 255, ${1 - distance / maxDistance * 2})`;
                        this.ctx.lineWidth = 1.5;
                        this.ctx.moveTo(p.x, p.y);
                        this.ctx.lineTo(this.mouse.x, this.mouse.y);
                        this.ctx.stroke();
                    }
                } else {
                    // Retornar ao tamanho normal
                    p.size = Math.max(p.baseSize, p.size * 0.95);
                }
            }
            
            // Atualizar posição com movimento suave
            p.x += p.speedX;
            p.y += p.speedY;
            
            // Limites da tela com retorno suave
            if (p.x < 0) {
                p.speedX = Math.abs(p.speedX) * 0.7;
                p.x = 0;
            } else if (p.x > this.canvas.width) {
                p.speedX = -Math.abs(p.speedX) * 0.7;
                p.x = this.canvas.width;
            }
            
            if (p.y < 0) {
                p.speedY = Math.abs(p.speedY) * 0.7;
                p.y = 0;
            } else if (p.y > this.canvas.height) {
                p.speedY = -Math.abs(p.speedY) * 0.7;
                p.y = this.canvas.height;
            }
            
            // Desenhar partícula com brilho
            try {
                // Garantir que as coordenadas e tamanho são números finitos
                const x = isFinite(p.x) ? p.x : 0;
                const y = isFinite(p.y) ? p.y : 0;
                const size = isFinite(p.size) ? Math.max(0.1, p.size) : 1;
                
                const gradient = this.ctx.createRadialGradient(
                    x, y, 0,
                    x, y, size * 2
                );
                gradient.addColorStop(0, p.color || '#00ccff');
                gradient.addColorStop(1, 'rgba(0,0,0,0)');
                
                this.ctx.beginPath();
                this.ctx.arc(x, y, size * 1.5, 0, Math.PI * 2);
                this.ctx.fillStyle = gradient;
                this.ctx.fill();
            } catch (e) {
                console.error('Erro ao desenhar partícula:', e);
            }
            
            // Resetar conexões
            p.connections = [];
            
            // Verificar conexões com outras partículas
            for (let j = i + 1; j < this.particles.length; j++) {
                const p2 = this.particles[j];
                const distance = Math.sqrt(
                    Math.pow(p.x - p2.x, 2) + 
                    Math.pow(p.y - p2.y, 2)
                );
                
                if (distance < 150) {
                    // Adicionar conexão
                    p.connections.push(p2);
                    
                    // Desenhar linha de conexão
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(0, 204, 255, ${1 - distance/150})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();
                    
                    // Efeito de pulso nas partículas conectadas
                    if (distance < 100) {
                        p.size = Math.min(3, p.size + 0.05);
                        p2.size = Math.min(3, p2.size + 0.05);
                    }
                }
            }
            
            // Reduzir tamanho gradualmente
            p.size = Math.max(1, p.size * 0.99);
            
            // Movimento orgânico com noise
            const time = Date.now() * 0.001;
            p.speedX = p.baseSpeedX + Math.sin(time + p.x * 0.01) * 0.2;
            p.speedY = p.baseSpeedY + Math.cos(time + p.y * 0.01) * 0.2;
            
            // Limitar velocidade
            const speed = Math.sqrt(p.speedX * p.speedX + p.speedY * p.speedY);
            const maxSpeed = 1.5;
            if (speed > maxSpeed) {
                p.speedX = (p.speedX / speed) * maxSpeed;
                p.speedY = (p.speedY / speed) * maxSpeed;
            }
        }
        
        // Ocasionalmente adicionar ou remover partículas
        if (Math.random() < 0.02 && this.particles.length < this.maxParticles) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 1,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                speedX: Math.random() * 2,
                speedY: Math.random() * 2,
                connections: []
            });
        }
    }

    animate() {
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    new BackgroundAnimation();
});
