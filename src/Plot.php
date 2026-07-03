<?php

declare(strict_types=1);

namespace GeoPlot;

use yii\base\Widget;
use yii\helpers\Html;
use yii\helpers\Json;
use yii\web\View;

class Plot extends Widget
{
    /**
     * @var Dataset[]
     */
    public $datasets = [];

    /**
     * Width of the plot.
     *
     * @var string
     */
    public $width = '100%';

    /**
     * Height of the plot.
     *
     * @var string
     */
    public $height = '600px';

    /**
     * Maximum zoom level for dense datasets.
     *
     * @var int|float
     */
    public $maxZoom = 200;

    /**
     * Additional HTML attributes.
     *
     * @var array
     */
    public $options = [];

    public function run()
    {
        PlotAsset::register($this->view);

        $id = $this->getId();

        $datasets = [];

        foreach ($this->datasets as $dataset) {

            if ($dataset instanceof Dataset) {
                $datasets[] = $dataset->toArray();
            }

        }

        $config = [
            'id' => $id,
            'datasets' => $datasets,
            'maxZoom' => $this->maxZoom,
        ];

        $json = Json::htmlEncode($config);

        $this->view->registerJs(
            "new GeoPlot({$json});",
            View::POS_READY
        );

        $options = array_merge([
            'id' => $id,
            'class' => 'geoplot-container',
            'style' => sprintf(
                'width:%s;height:%s;',
                $this->width,
                $this->height
            ),
        ], $this->options);

        return Html::tag(
            'div',
            Html::tag('canvas', ''),
            $options
        );
    }
}
