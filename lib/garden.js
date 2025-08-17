var $window = $(window), gardenCtx, gardenCanvas, $garden, garden;
var clientWidth = $(window).width();
var clientHeight = $(window).height();

$(function () {
    // setup garden
    $loveHeart = $("#loveHeart");
    var offsetX = $loveHeart.width() / 2;
    var offsetY = $loveHeart.height() / 2 - 55;
    $garden = $("#garden");
    gardenCanvas = $garden[0];
    gardenCanvas.width = $("#loveHeart").width();
    gardenCanvas.height = $("#loveHeart").height()
    gardenCtx = gardenCanvas.getContext("2d");
    gardenCtx.globalCompositeOperation = "lighter";
    garden = new Garden(gardenCtx, gardenCanvas);

    $("#content").css("width", $loveHeart.width() + $("#code").width());
    $("#content").css("height", Math.max($loveHeart.height(), $("#code").height()));
    $("#content").css("margin-top", Math.max(($window.height() - $("#content").height()) / 2, 10));
    $("#content").css("margin-left", Math.max(($window.width() - $("#content").width()) / 2, 10));

    // renderLoop
    setInterval(function () {
        garden.render();
    }, Garden.options.growSpeed);
});

$(window).resize(function () {
    var newWidth = $(window).width();
    var newHeight = $(window).height();
    if (newWidth != clientWidth && newHeight != clientHeight) {
        location.replace(location);
    }
});

function getHeartPoint(angle) {
    var t = angle / Math.PI;
    var x = 19.5 * (16 * Math.pow(Math.sin(t), 3));
    var y = -20 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return new Array(offsetX + x, offsetY + y);
}

function startHeartAnimation() {
    var interval = 50;
    var angle = 10;
    var heart = new Array();
    var animationTimer = setInterval(function () {
        var bloom = getHeartPoint(angle);
        var draw = true;
        for (var i = 0; i < heart.length; i++) {
            var p = heart[i];
            var distance = Math.sqrt(Math.pow(p[0] - bloom[0], 2) + Math.pow(p[1] - bloom[1], 2));
            if (distance < Garden.options.bloomRadius.max * 1.3) {
                draw = false;
                break;
            }
        }
        if (draw) {
            heart.push(bloom);
            garden.createRandomBloom(bloom[0], bloom[1]);
        }
        if (angle >= 30) {
            clearInterval(animationTimer);
            showMessages();
        } else {
            angle += 0.2;
        }
    }, interval);
}

(function ($) {
    $.fn.typewriter = function () {
        this.each(function () {
            var $ele = $(this), str = $ele.html(), progress = 0;
            $ele.html('');
            var timer = setInterval(function () {
                var current = str.substr(progress, 1);
                if (current == '<') {
                    progress = str.indexOf('>', progress) + 1;
                } else {
                    progress++;
                }
                $ele.html(str.substring(0, progress) + (progress & 1 ? '_' : ''));
                if (progress >= str.length) {
                    clearInterval(timer);
                }
            }, 75);
        });
        return this;
    };
})(jQuery);

function timeElapse(date) {
    var current = new Date();
    var seconds = ((Date.parse(current) - Date.parse(date)) / 1000);
    var days = Math.floor(seconds / (3600 * 24));
    seconds = seconds % (3600 * 24);
    var hours = Math.floor(seconds / 3600);
    if (hours < 10) {
        hours = "0" + hours;
    }
    seconds = seconds % 3600;
    var minutes = Math.floor(seconds / 60);
    if (minutes < 10) {
        minutes = "0" + minutes;
    }
    seconds = seconds % 60;
    if (seconds < 10) {
        seconds = "0" + seconds;
    }
    var result = "<span class=\"digit\">" + days + "</span> ngày <span class=\"digit\">" + hours + "</span> giờ <span class=\"digit\">" + minutes + "</span> phút <span class=\"digit\">" + seconds + "</span> giây";
    $("#elapseClock").html(result);
}

function showMessages() {
    adjustWordsPosition();
    $('#messages').fadeIn(5000, function () {
    });
    adjustLoveUPosition();
    $('#loveu').fadeIn(9000, function () {
    });

}

function adjustWordsPosition() {
    $('#words').css("position", "absolute");
    $('#words').css("top", $("#garden").position().top + 210);
    $('#words').css("left", $("#garden").position().left + 195);
}
function adjustLoveUPosition() {
    $('#words2').css("position", "absolute");
    $('#words2').css("top", $("#garden").position().top + 300);
    $('#words2').css("left", $("#garden").position().left + 350);
}
function adjustCodePosition() {
    $('#code').css("margin-top", ($("#garden").height() - $("#code").height()) / 2);
}

//function showLoveU() {
//    $('#loveu').fadeIn(3000);
//}

function Vector(e, t) {
    this.x = e;
    this.y = t
}

function Petal(e, t, n, r, i, s) {
    this.stretchA = e;
    this.stretchB = t;
    this.startAngle = n;
    this.angle = r;
    this.bloom = s;
    this.growFactor = i;
    this.r = 1;
    this.isfinished = false
}

function Bloom(e, t, n, r, i) {
    this.p = e;
    this.r = t;
    this.c = n;
    this.pc = r;
    this.petals = [];
    this.garden = i;
    this.init();
    this.garden.addBloom(this)
}

function Garden(e, t) {
    this.blooms = [];
    this.element = t;
    this.ctx = e
}
Vector.prototype = {
    rotate: function(e) {
        var t = this.x;
        var n = this.y;
        this.x = Math.cos(e) * t - Math.sin(e) * n;
        this.y = Math.sin(e) * t + Math.cos(e) * n;
        return this
    },
    mult: function(e) {
        this.x *= e;
        this.y *= e;
        return this
    },
    clone: function() {
        return new Vector(this.x, this.y)
    },
    length: function() {
        return Math.sqrt(this.x * this.x + this.y * this.y)
    },
    subtract: function(e) {
        this.x -= e.x;
        this.y -= e.y;
        return this
    },
    set: function(e, t) {
        this.x = e;
        this.y = t;
        return this
    }
};
Petal.prototype = {
    draw: function() {
        var e = this.bloom.garden.ctx;
        var t, n, r, i;
        t = (new Vector(0, this.r)).rotate(Garden.degrad(this.startAngle));
        n = t.clone().rotate(Garden.degrad(this.angle));
        r = t.clone().mult(this.stretchA);
        i = n.clone().mult(this.stretchB);
        e.strokeStyle = this.bloom.c;
        e.beginPath();
        e.moveTo(t.x, t.y);
        e.bezierCurveTo(r.x, r.y, i.x, i.y, n.x, n.y);
        e.stroke()
    },
    render: function() {
        if (this.r <= this.bloom.r) {
            this.r += this.growFactor;
            this.draw()
        } else {
            this.isfinished = true
        }
    }
};
Bloom.prototype = {
    draw: function() {
        var e, t = true;
        this.garden.ctx.save();
        this.garden.ctx.translate(this.p.x, this.p.y);
        for (var n = 0; n < this.petals.length; n++) {
            e = this.petals[n];
            e.render();
            t *= e.isfinished
        }
        this.garden.ctx.restore();
        if (t == true) {
            this.garden.removeBloom(this)
        }
    },
    init: function() {
        var e = 360 / this.pc;
        var t = Garden.randomInt(0, 90);
        for (var n = 0; n < this.pc; n++) {
            this.petals.push(new Petal(Garden.random(Garden.options.petalStretch.min, Garden.options.petalStretch.max), Garden.random(Garden.options.petalStretch.min, Garden.options.petalStretch.max), t + n * e, e, Garden.random(Garden.options.growFactor.min, Garden.options.growFactor.max), this))
        }
    }
};
Garden.prototype = {
    render: function() {
        for (var e = 0; e < this.blooms.length; e++) {
            this.blooms[e].draw()
        }
    },
    addBloom: function(e) {
        this.blooms.push(e)
    },
    removeBloom: function(e) {
        var t;
        for (var n = 0; n < this.blooms.length; n++) {
            t = this.blooms[n];
            if (t === e) {
                this.blooms.splice(n, 1);
                return this
            }
        }
    },
    createRandomBloom: function(e, t) {
        this.createBloom(e, t, Garden.randomInt(Garden.options.bloomRadius.min, Garden.options.bloomRadius.max), Garden.randomrgba(Garden.options.color.rmin, Garden.options.color.rmax, Garden.options.color.gmin, Garden.options.color.gmax, Garden.options.color.bmin, Garden.options.color.bmax, Garden.options.color.opacity), Garden.randomInt(Garden.options.petalCount.min, Garden.options.petalCount.max))
    },
    createBloom: function(e, t, n, r, i) {
        new Bloom(new Vector(e, t), n, r, i, this)
    },
    clear: function() {
        this.blooms = [];
        this.ctx.clearRect(0, 0, this.element.width, this.element.height)
    }
};
Garden.options = {
    petalCount: {
        min: 8,
        max: 15
    },
    petalStretch: {
        min: .1,
        max: 3
    },
    growFactor: {
        min: .1,
        max: 1
    },
    bloomRadius: {
        min: 8,
        max: 10
    },
    density: 10,
    growSpeed: 1e3 / 60,
    color: {
        rmin: 128,
        rmax: 255,
        gmin: 0,
        gmax: 128,
        bmin: 0,
        bmax: 128,
        opacity: .1
    },
    tanAngle: 60
};
Garden.random = function(e, t) {
    return Math.random() * (t - e) + e
};
Garden.randomInt = function(e, t) {
    return Math.floor(Math.random() * (t - e + 1)) + e
};
Garden.circle = 2 * Math.PI;
Garden.degrad = function(e) {
    return Garden.circle / 360 * e
};
Garden.raddeg = function(e) {
    return e / Garden.circle * 360
};
Garden.rgba = function(e, t, n, r) {
    return "rgba(" + e + "," + t + "," + n + "," + r + ")"
};
Garden.randomrgba = function(e, t, n, r, i, s, o) {
    var u = Math.round(Garden.random(e, t));
    var a = Math.round(Garden.random(n, r));
    var f = Math.round(Garden.random(i, s));
    var l = 5;
    if (Math.abs(u - a) <= l && Math.abs(a - f) <= l && Math.abs(f - u) <= l) {
        return Garden.rgba(e, t, n, r, i, s, o)
    } else {
        return Garden.rgba(u, a, f, o)
    }
};
