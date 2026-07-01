<?php

declare(strict_types=1);

namespace GeoPlot;

use yii\web\AssetBundle;
use yii\web\View;

/**
 * Asset bundle for the GeoPlot widget.
 */
class PlotAsset extends AssetBundle
{
    /**
     * Asset source directory.
     *
     * @var string
     */
    public $sourcePath = __DIR__ . '/assets';

    /**
     * CSS files.
     *
     * @var array
     */
    public $css = [
        'css/geoplot.css',
    ];

    /**
     * JavaScript files.
     *
     * @var array
     */
    public $js = [
        'js/geoplot.js',
    ];

    /**
     * Asset dependencies.
     *
     * @var array
     */
    public $depends = [
        'yii\web\YiiAsset',
    ];

    /**
     * Load JavaScript before </body>.
     *
     * @var array
     */
    public $jsOptions = [
        // 'position' => View::POS_END,
    ];
}