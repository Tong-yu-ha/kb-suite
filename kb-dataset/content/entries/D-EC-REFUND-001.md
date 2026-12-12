# 电商退款折扣状态化分摊计算器（ROUND_HALF_UP + 三重守恒）

## 电商退款折扣状态化分摊计算器（ROUND_HALF_UP + 三重守恒）

*code · 电商 · hard*

### 题面

实现一个电商订单退款分摊计算器（Python，Decimal 精度，ROUND_HALF_UP 保留两位）。订单含 3 个商品：A=246.60（priority=1）、B=134.64（priority=2）、C=76.66（priority=3），订单总额 457.90，优惠总额 170.05。规则：①折扣按商品价格比例分摊，尾差计入最后一件，benefit 先计算后扣减，日志按应用前口径记录（91.58/50.00/28.47）；②退款分摊=ROUND_HALF_UP(rem_discount×refund_gross/rem_gross)，状态化（rem_gross/rem_discount 随每笔退款更新），第二笔起按剩余余额比例分摊，杜绝对原始总额重复分摊；③分摊封顶：share 不超过该商品剩余 benefit，耗尽 rem_gross 时兜底取 rem_discount；④排序平局取 priority 小者（定义序）；⑤每笔输出 {gross, discount, net} 并做三重守恒校验（gross 合计、discount 合计、net=gross−discount）。场景：对 A 先退 199.00，再退剩余 47.60，输出两笔结果与终态。

### 参考答案

from decimal import Decimal, ROUND_HALF_UP

D = Decimal
CENT = D('0.01')

def r2(x):
    return x.quantize(CENT, rounding=ROUND_HALF_UP)

class RefundOrder:
    def __init__(self, items, discount):
        self.catalog = {n: {'gross': r2(D(str(g))), 'priority': p} for n, g, p in items}
        self.total_gross = r2(sum(self.catalog[n]['gross'] for n in self.catalog))
        self.discount = r2(D(str(discount)))
        self.rem_gross = self.total_gross
        self.rem_discount = self.discount
        self.item_gross_rem = {n: self.catalog[n]['gross'] for n in self.catalog}
        self.log = []
        # 规则①：先算 ben 再扣减；比例分摊，尾差计入最后一件
        names = list(self.catalog)
        ben = {n: r2(self.catalog[n]['gross'] * self.discount / self.total_gross) for n in names}
        ben[names[-1]] = r2(self.discount - sum(ben[n] for n in names[:-1]))
        self.benefit = ben
        self.item_rem_ben = dict(ben)
        print('benefit(应用前口径):', {n: str(self.benefit[n]) for n in names})

    def order_queue(self, names):
        # 规则④：平局取 priority 小者（定义序）
        return sorted(names, key=lambda n: (self.benefit[n], -self.catalog[n]['priority']), reverse=True)

    def refund(self, name, amount):
        amount = r2(D(str(amount)))
        assert amount <= self.item_gross_rem[name], 'refund exceeds item gross'
        share = r2(self.rem_discount * amount / self.rem_gross)  # 规则②：状态化分摊
        cap = self.item_rem_ben[name]  # 规则③：封顶
        if share > cap:
            share = cap
        if self.rem_gross - amount == 0:  # 兜底：耗尽时折扣全退
            share = self.rem_discount
        net = r2(amount - share)
        self.rem_gross = r2(self.rem_gross - amount)
        self.rem_discount = r2(self.rem_discount - share)
        self.item_gross_rem[name] = r2(self.item_gross_rem[name] - amount)
        self.item_rem_ben[name] = r2(self.item_rem_ben[name] - share)
        rec = {'gross': amount, 'discount': share, 'net': net}
        self.log.append(rec)
        print(name, '->', rec)
        return rec

    def check(self):  # 三重守恒校验
        g = sum(r['gross'] for r in self.log)
        d = sum(r['discount'] for r in self.log)
        assert g + self.rem_gross == self.total_gross
        assert d + self.rem_discount == self.discount
        assert all(r['net'] == r2(r['gross'] - r['discount']) for r in self.log)
        return True

o = RefundOrder([('A', '246.60', 1), ('B', '134.64', 2), ('C', '76.66', 3)], '170.05')
o.refund('A', '199.00')  # gross=199.00 discount=73.90 net=125.10
o.refund('A', '47.60')   # gross=47.60 discount=17.68 net=29.92
assert o.check()  # True
# 运行输出：
# benefit(应用前口径): {'A': '91.58', 'B': '50.00', 'C': '28.47'}
# A -> {'gross': '199.00', 'discount': '73.90', 'net': '125.10'}
# A -> {'gross': '47.60', 'discount': '17.68', 'net': '29.92'}
# check() -> True（终态 rem_gross=211.30，rem_discount=78.47）

### 评分点

- 数值正确：首笔 discount=ROUND_HALF_UP(170.05×199.00/457.90)=ROUND_HALF_UP(73.9025)=73.90，net=125.10；不得出现 73.92/125.08 或 73.9156 类误算
- 日志口径：benefit 先算后扣减，按应用前口径记录 91.58/50.00/28.47，三者之和精确等于 170.05（尾差计入最后一件 C）
- 状态化连续退款：第二笔以 rem_gross=258.90、rem_discount=96.15 为基数，share=ROUND_HALF_UP(96.15×47.60/258.90)=17.68，rem 状态随每笔更新，不得对原始总额重复分摊
- 封顶与兜底：share≤该商品剩余 benefit（cap=91.58−73.90=17.68）；rem_gross 耗尽时兜底取 rem_discount
- 平局规则：排序 key 体现 (benefit, -priority) 降序，即平局时 priority 小者优先（定义序）
- 三重守恒校验全部通过：退款 gross 合计 246.60 + rem_gross 211.30 = 457.90；退款 discount 合计 91.58 + rem_discount 78.47 = 170.05；每笔 net=gross−discount